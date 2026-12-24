# imports
import numpy as np
from typing import Dict, Any, Optional


class Bettor:
    """
    Base class for a bettor.

    A bettor has:
        - an integer ID
        - a dictionary of parameters
        - a decision rule
        - a stake rule

    The decision rule returns:
        "H"  = bet on home
        "A"  = bet on away
        None = do not bet

    The stake rule returns the dollar amount staked.
    """

    def __init__(self, bettor_id: int, params: Dict[str, Any]):
        self.bettor_id = bettor_id
        self.params = params

    def decision(self, dH: float, dA: float, **kwargs) -> Optional[str]:
        raise NotImplementedError("Subclasses must define a decision rule.")

    def stake(
        self,
        dH: float,
        dA: float,
        side: Optional[str],
        **kwargs
    ) -> float:
        raise NotImplementedError("Subclasses must define a stake rule.")

    def _check_odds(self, dH: float, dA: float) -> None:
        if dH <= 1:
            raise ValueError("Home decimal odds dH must be greater than 1.")
        if dA <= 1:
            raise ValueError("Away decimal odds dA must be greater than 1.")

    def _require_param(self, name: str) -> None:
        if name not in self.params:
            raise ValueError(f"{self.__class__.__name__} requires parameter '{name}'.")

    def _bankroll(self) -> float:
        self._require_param("B")
        B = float(self.params["B"])

        if B <= 0:
            raise ValueError("Bankroll B must be positive.")

        return B

    def _f_max(self) -> float:
        self._require_param("f_max")
        f_max = float(self.params["f_max"])

        if f_max < 0 or f_max > 1:
            raise ValueError("f_max must be between 0 and 1.")

        return f_max

    def _stake_from_fraction(self, f: float) -> float:
        """
        Convert a fraction of bankroll into a dollar stake.

        The fraction is clipped to [0, f_max].
        """
        f = max(0.0, min(float(f), self._f_max()))
        return self._bankroll() * f

    def _check_side(self, side: Optional[str]) -> None:
        if side not in ["H", "A", None]:
            raise ValueError("side must be 'H', 'A', or None.")


class LongshotBettor(Bettor):
    """
    Longshot bettor.

    Decision parameter:
        tau:
            Longshot threshold, tau > 1.

    Stake parameters:
        B:
            Bankroll.

        f_max:
            Maximum bankroll fraction.

        stake_scale:
            Controls how aggressively stake increases with payout.

    Decision rule:
        Bet on the side with larger odds if those odds exceed tau.

    Stake rule:
        Stake increases with how far the chosen odds exceed tau.
    """

    def __init__(self, bettor_id: int, params: Dict[str, Any]):
        super().__init__(bettor_id, params)

        for name in ["tau", "B", "f_max", "stake_scale"]:
            self._require_param(name)

        if self.params["tau"] <= 1:
            raise ValueError("Longshot threshold tau must be greater than 1.")

        if self.params["stake_scale"] < 0:
            raise ValueError("Longshot stake_scale must be nonnegative.")

        self._bankroll()
        self._f_max()

    def decision(self, dH: float, dA: float, **kwargs) -> Optional[str]:
        self._check_odds(dH, dA)

        tau = self.params["tau"]

        if dH > tau and dH >= dA:
            return "H"
        elif dA > tau and dA > dH:
            return "A"
        else:
            return None

    def stake(
        self,
        dH: float,
        dA: float,
        side: Optional[str],
        **kwargs
    ) -> float:
        self._check_odds(dH, dA)
        self._check_side(side)

        if side is None:
            return 0.0

        tau = self.params["tau"]
        stake_scale = self.params["stake_scale"]

        d = dH if side == "H" else dA

        f = stake_scale * max(d - tau, 0.0)

        return self._stake_from_fraction(f)


class SharpBettor(Bettor):
    """
    Sharp bettor.

    Decision parameter:
        tau:
            Minimum required expected value edge, tau >= 0.

    Stake parameters:
        B:
            Bankroll.

        f_max:
            Maximum bankroll fraction.

        kelly_fraction:
            Fraction of Kelly stake used.

    Decision rule:
        Bet on the side with larger positive expected value.

    Stake rule:
        Fractional Kelly criterion.
    """

    def __init__(self, bettor_id: int, params: Dict[str, Any]):
        super().__init__(bettor_id, params)

        for name in ["tau", "B", "f_max", "kelly_fraction"]:
            self._require_param(name)

        if self.params["tau"] < 0:
            raise ValueError("Sharp bettor threshold tau must be nonnegative.")

        if self.params["kelly_fraction"] < 0 or self.params["kelly_fraction"] > 1:
            raise ValueError("kelly_fraction must be between 0 and 1.")

        self._bankroll()
        self._f_max()

    def _get_probs(self, **kwargs) -> tuple[float, float]:
        if "pH" not in kwargs:
            raise ValueError("SharpBettor requires keyword argument 'pH'.")
        if "pA" not in kwargs:
            raise ValueError("SharpBettor requires keyword argument 'pA'.")

        pH = float(kwargs["pH"])
        pA = float(kwargs["pA"])

        if pH < 0 or pH > 1:
            raise ValueError("pH must be a probability between 0 and 1.")
        if pA < 0 or pA > 1:
            raise ValueError("pA must be a probability between 0 and 1.")
        if abs((pH + pA) - 1.0) > 1e-8:
            raise ValueError("pH and pA must sum to 1.")

        return pH, pA

    def decision(self, dH: float, dA: float, **kwargs) -> Optional[str]:
        self._check_odds(dH, dA)

        pH, pA = self._get_probs(**kwargs)
        tau = self.params["tau"]

        evH = pH * dH - 1
        evA = pA * dA - 1

        if evH > tau and evH >= evA:
            return "H"
        elif evA > tau and evA > evH:
            return "A"
        else:
            return None

    def stake(
        self,
        dH: float,
        dA: float,
        side: Optional[str],
        **kwargs
    ) -> float:
        self._check_odds(dH, dA)
        self._check_side(side)

        if side is None:
            return 0.0

        pH, pA = self._get_probs(**kwargs)

        if side == "H":
            p = pH
            d = dH
        else:
            p = pA
            d = dA

        # Kelly fraction for decimal odds:
        # f* = (p*d - 1)/(d - 1)
        kelly_star = (p * d - 1.0) / (d - 1.0)

        f = self.params["kelly_fraction"] * max(kelly_star, 0.0)

        return self._stake_from_fraction(f)


class FavoriteBettor(Bettor):
    """
    Favorite bettor.

    This bettor bets the apparent favorite only if the favorite is clear enough.

    Decision parameter:
        tau:
            Minimum odds gap required before betting, tau > 0.

    Stake parameters:
        B:
            Bankroll.

        f_max:
            Maximum bankroll fraction.

        stake_scale:
            Controls how stake increases with odds gap.

    Decision rule:
        Bet on the lower-odds side if the odds gap exceeds tau.

    Stake rule:
        Stake increases with |dH - dA|.
    """

    def __init__(self, bettor_id: int, params: Dict[str, Any]):
        super().__init__(bettor_id, params)

        for name in ["tau", "B", "f_max", "stake_scale"]:
            self._require_param(name)

        if self.params["tau"] <= 0:
            raise ValueError("Favorite bettor parameter tau must be greater than 0.")

        if self.params["stake_scale"] < 0:
            raise ValueError("Favorite bettor stake_scale must be nonnegative.")

        self._bankroll()
        self._f_max()

    def decision(self, dH: float, dA: float, **kwargs) -> Optional[str]:
        self._check_odds(dH, dA)

        tau = self.params["tau"]

        if dA - dH > tau:
            return "H"
        elif dH - dA > tau:
            return "A"
        else:
            return None

    def stake(
        self,
        dH: float,
        dA: float,
        side: Optional[str],
        **kwargs
    ) -> float:
        self._check_odds(dH, dA)
        self._check_side(side)

        if side is None:
            return 0.0

        gap = abs(dH - dA)
        f = self.params["stake_scale"] * gap

        return self._stake_from_fraction(f)


class RecreationalBettor(Bettor):
    """
    Recreational bettor.

    This bettor simply bets on the apparent favorite.

    Decision parameters:
        None.

    Stake parameters:
        B:
            Bankroll.

        f_max:
            Maximum bankroll fraction.

        f_fixed:
            Fixed bankroll fraction staked when betting.

    Decision rule:
        Bet on the side with lower odds.

    Stake rule:
        Fixed fraction of bankroll.
    """

    def __init__(self, bettor_id: int, params: Dict[str, Any]):
        super().__init__(bettor_id, params)

        for name in ["B", "f_max", "f_fixed"]:
            self._require_param(name)

        if self.params["f_fixed"] < 0 or self.params["f_fixed"] > 1:
            raise ValueError("Recreational bettor f_fixed must be between 0 and 1.")

        self._bankroll()
        self._f_max()

    def decision(self, dH: float, dA: float, **kwargs) -> Optional[str]:
        self._check_odds(dH, dA)

        if dH < dA:
            return "H"
        elif dA < dH:
            return "A"
        else:
            return None

    def stake(
        self,
        dH: float,
        dA: float,
        side: Optional[str],
        **kwargs
    ) -> float:
        self._check_odds(dH, dA)
        self._check_side(side)

        if side is None:
            return 0.0

        return self._stake_from_fraction(self.params["f_fixed"])


class PopularityBettor(Bettor):
    """
    Popularity bettor.

    This bettor prefers the more popular team.

    Decision parameter:
        tau:
            Minimum decimal odds required before betting, tau > 1.

    Stake parameters:
        B:
            Bankroll.

        f_max:
            Maximum bankroll fraction.

        stake_scale:
            Controls how stake increases with payout above tau.

    Additional information:
        P:
            "H" if home is more popular.
            "A" if away is more popular.

    Decision rule:
        Bet on the popular team if that team's odds exceed tau.

    Stake rule:
        Stake increases with d - tau.
    """

    def __init__(self, bettor_id: int, params: Dict[str, Any]):
        super().__init__(bettor_id, params)

        for name in ["tau", "B", "f_max", "stake_scale"]:
            self._require_param(name)

        if self.params["tau"] <= 1:
            raise ValueError("Popularity bettor threshold tau must be greater than 1.")

        if self.params["stake_scale"] < 0:
            raise ValueError("Popularity bettor stake_scale must be nonnegative.")

        self._bankroll()
        self._f_max()

    def decision(self, dH: float, dA: float, **kwargs) -> Optional[str]:
        self._check_odds(dH, dA)

        if "P" not in kwargs:
            raise ValueError("PopularityBettor requires keyword argument 'P'.")

        P = str(kwargs["P"])
        tau = self.params["tau"]

        if P not in ["H", "A"]:
            raise ValueError("P must be either 'H' or 'A'.")

        if P == "H" and dH > tau:
            return "H"
        elif P == "A" and dA > tau:
            return "A"
        else:
            return None

    def stake(
        self,
        dH: float,
        dA: float,
        side: Optional[str],
        **kwargs
    ) -> float:
        self._check_odds(dH, dA)
        self._check_side(side)

        if side is None:
            return 0.0

        tau = self.params["tau"]
        stake_scale = self.params["stake_scale"]

        d = dH if side == "H" else dA

        f = stake_scale * max(d - tau, 0.0)

        return self._stake_from_fraction(f)


class MomentumBettor(Bettor):
    """
    Momentum bettor.

    This bettor believes recent performance predicts future performance.

    Decision parameters:
        tau:
            Minimum decimal odds required before betting, tau > 1.

        delta:
            Minimum recent win-rate gap required before betting, delta >= 0.

    Stake parameters:
        B:
            Bankroll.

        f_max:
            Maximum bankroll fraction.

        stake_scale:
            Controls how stake increases with recent win-rate gap.

    Additional information:
        nH, kH:
            Recent number of home-team games and wins.

        nA, kA:
            Recent number of away-team games and wins.

    Decision rule:
        Bet on the team with better recent win rate if:
            - the recent win-rate gap exceeds delta;
            - the odds on that team exceed tau.

    Stake rule:
        Stake increases with recent win-rate gap.
    """

    def __init__(self, bettor_id: int, params: Dict[str, Any]):
        super().__init__(bettor_id, params)

        for name in ["tau", "delta", "B", "f_max", "stake_scale"]:
            self._require_param(name)

        if self.params["tau"] <= 1:
            raise ValueError("Momentum bettor threshold tau must be greater than 1.")

        if self.params["delta"] < 0:
            raise ValueError("Momentum bettor delta must be nonnegative.")

        if self.params["stake_scale"] < 0:
            raise ValueError("Momentum bettor stake_scale must be nonnegative.")

        self._bankroll()
        self._f_max()

    def _recent_rates(self, **kwargs) -> tuple[float, float]:
        required = ["nH", "kH", "nA", "kA"]

        for key in required:
            if key not in kwargs:
                raise ValueError(f"MomentumBettor requires keyword argument '{key}'.")

        nH = float(kwargs["nH"])
        kH = float(kwargs["kH"])
        nA = float(kwargs["nA"])
        kA = float(kwargs["kA"])

        if nH <= 0:
            raise ValueError("nH must be positive.")
        if nA <= 0:
            raise ValueError("nA must be positive.")
        if kH < 0 or kH > nH:
            raise ValueError("kH must satisfy 0 <= kH <= nH.")
        if kA < 0 or kA > nA:
            raise ValueError("kA must satisfy 0 <= kA <= nA.")

        return kH / nH, kA / nA

    def decision(self, dH: float, dA: float, **kwargs) -> Optional[str]:
        self._check_odds(dH, dA)

        tau = self.params["tau"]
        delta = self.params["delta"]

        home_rate, away_rate = self._recent_rates(**kwargs)

        if home_rate - away_rate > delta and dH > tau:
            return "H"
        elif away_rate - home_rate > delta and dA > tau:
            return "A"
        else:
            return None

    def stake(
        self,
        dH: float,
        dA: float,
        side: Optional[str],
        **kwargs
    ) -> float:
        self._check_odds(dH, dA)
        self._check_side(side)

        if side is None:
            return 0.0

        home_rate, away_rate = self._recent_rates(**kwargs)
        gap = abs(home_rate - away_rate)

        f = self.params["stake_scale"] * gap

        return self._stake_from_fraction(f)


class NoiseBettor(Bettor):
    """
    Noise bettor.

    This bettor randomly chooses which side to consider, then only bets if
    the chosen side has odds above tau.

    Decision parameter:
        tau:
            Minimum decimal odds required before betting, tau > 1.

    Stake parameters:
        B:
            Bankroll.

        f_max:
            Maximum bankroll fraction.

        f_fixed:
            Fixed bankroll fraction staked when betting.

    Decision rule:
        Flip a fair coin to choose which side to consider.
        Bet only if that side's odds exceed tau.

    Stake rule:
        Fixed fraction of bankroll.
    """

    def __init__(self, bettor_id: int, params: Dict[str, Any]):
        super().__init__(bettor_id, params)

        for name in ["tau", "B", "f_max", "f_fixed"]:
            self._require_param(name)

        if self.params["tau"] <= 1:
            raise ValueError("Noise bettor threshold tau must be greater than 1.")

        if self.params["f_fixed"] < 0 or self.params["f_fixed"] > 1:
            raise ValueError("Noise bettor f_fixed must be between 0 and 1.")

        self._bankroll()
        self._f_max()

    def decision(self, dH: float, dA: float, **kwargs) -> Optional[str]:
        self._check_odds(dH, dA)

        tau = self.params["tau"]

        coin = np.random.binomial(n=1, p=0.5)

        if coin == 1 and dH > tau:
            return "H"
        elif coin == 0 and dA > tau:
            return "A"
        else:
            return None

    def stake(
        self,
        dH: float,
        dA: float,
        side: Optional[str],
        **kwargs
    ) -> float:
        self._check_odds(dH, dA)
        self._check_side(side)

        if side is None:
            return 0.0

        return self._stake_from_fraction(self.params["f_fixed"])