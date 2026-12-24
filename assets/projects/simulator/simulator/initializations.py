import numpy as np
from typing import Dict, Any

from bettors import (
    Bettor,
    SharpBettor,
    LongshotBettor,
    FavoriteBettor,
    RecreationalBettor,
    PopularityBettor,
    MomentumBettor,
    NoiseBettor,
)


# market composition
RHO = {
    "sharp": 0.03,
    "longshot": 0.18,
    "favorite": 0.15,
    "recreational": 0.15,
    "popularity": 0.14,
    "momentum": 0.10,
    "noise": 0.25,
}


def _check_rho(rho: Dict[str, float]) -> None:
    """
    Check that the market composition probabilities are valid.
    """
    total = sum(rho.values())

    if abs(total - 1.0) > 1e-8:
        raise ValueError(f"Market composition probabilities must sum to 1. Got {total}.")

    for name, prob in rho.items():
        if prob < 0:
            raise ValueError(f"Market composition probability for {name} is negative.")


def _fixed_params(archetype: str) -> Dict[str, Any]:
    """
    Return one fixed parameter dictionary for an archetype.

    Used when homogeneous=True.
    In that case, every bettor of the same archetype has the same parameters.
    """

    if archetype == "sharp":
        return {
            "tau": 0.01,
            "B": 1000.0,
            "f_max": 0.10,
            "kelly_fraction": 0.50,
        }

    elif archetype == "longshot":
        return {
            "tau": 3.0,
            "B": 1000.0,
            "f_max": 0.10,
            "stake_scale": 0.02,
        }

    elif archetype == "favorite":
        return {
            "tau": 0.20,
            "B": 1000.0,
            "f_max": 0.10,
            "stake_scale": 0.05,
        }

    elif archetype == "recreational":
        return {
            "B": 1000.0,
            "f_max": 0.10,
            "f_fixed": 0.03,
        }

    elif archetype == "popularity":
        return {
            "tau": 1.5,
            "B": 1000.0,
            "f_max": 0.10,
            "stake_scale": 0.03,
        }

    elif archetype == "momentum":
        return {
            "tau": 2.0,
            "delta": 0.20,
            "B": 1000.0,
            "f_max": 0.10,
            "stake_scale": 0.20,
        }

    elif archetype == "noise":
        return {
            "tau": 1.5,
            "B": 1000.0,
            "f_max": 0.10,
            "f_fixed": 0.02,
        }

    else:
        raise ValueError(f"Unknown archetype: {archetype}")


def _random_params(archetype: str) -> Dict[str, Any]:
    """
    Randomly draw parameters for an archetype.

    Used when homogeneous=False.
    In that case, bettors of the same archetype share the same general
    behavioural pattern, but their individual parameters differ.
    """

    if archetype == "sharp":
        return {
            "tau": float(np.random.uniform(0.00, 0.05)),
            "B": float(np.random.uniform(500.0, 20000.0)),
            "f_max": float(np.random.uniform(0.05, 0.20)),
            "kelly_fraction": float(np.random.uniform(0.25, 0.75)),
        }

    elif archetype == "longshot":
        return {
            "tau": float(np.random.uniform(2.0, 6.0)),
            "B": float(np.random.uniform(300.0, 1500.0)),
            "f_max": float(np.random.uniform(0.05, 0.20)),
            "stake_scale": float(np.random.uniform(0.005, 0.03)),
        }

    elif archetype == "favorite":
        return {
            "tau": float(np.random.uniform(0.05, 0.40)),
            "B": float(np.random.uniform(300.0, 1500.0)),
            "f_max": float(np.random.uniform(0.03, 0.15)),
            "stake_scale": float(np.random.uniform(0.02, 0.08)),
        }

    elif archetype == "recreational":
        return {
            "B": float(np.random.uniform(200.0, 1000.0)),
            "f_max": float(np.random.uniform(0.03, 0.10)),
            "f_fixed": float(np.random.uniform(0.01, 0.05)),
        }

    elif archetype == "popularity":
        return {
            "tau": float(np.random.uniform(1.2, 2.5)),
            "B": float(np.random.uniform(300.0, 1500.0)),
            "f_max": float(np.random.uniform(0.03, 0.15)),
            "stake_scale": float(np.random.uniform(0.005, 0.04)),
        }

    elif archetype == "momentum":
        return {
            "tau": float(np.random.uniform(1.2, 3.0)),
            "delta": float(np.random.uniform(0.05, 0.40)),
            "B": float(np.random.uniform(300.0, 1500.0)),
            "f_max": float(np.random.uniform(0.03, 0.15)),
            "stake_scale": float(np.random.uniform(0.05, 0.30)),
        }

    elif archetype == "noise":
        return {
            "tau": float(np.random.uniform(1.1, 3.0)),
            "B": float(np.random.uniform(100.0, 800.0)),
            "f_max": float(np.random.uniform(0.02, 0.08)),
            "f_fixed": float(np.random.uniform(0.005, 0.03)),
        }

    else:
        raise ValueError(f"Unknown archetype: {archetype}")


def _make_bettor(
    archetype: str,
    bettor_id: int,
    params: Dict[str, Any],
) -> Bettor:
    """
    Create one bettor object from an archetype name.
    """

    if archetype == "sharp":
        return SharpBettor(bettor_id=bettor_id, params=params)

    elif archetype == "longshot":
        return LongshotBettor(bettor_id=bettor_id, params=params)

    elif archetype == "favorite":
        return FavoriteBettor(bettor_id=bettor_id, params=params)

    elif archetype == "recreational":
        return RecreationalBettor(bettor_id=bettor_id, params=params)

    elif archetype == "popularity":
        return PopularityBettor(bettor_id=bettor_id, params=params)

    elif archetype == "momentum":
        return MomentumBettor(bettor_id=bettor_id, params=params)

    elif archetype == "noise":
        return NoiseBettor(bettor_id=bettor_id, params=params)

    else:
        raise ValueError(f"Unknown archetype: {archetype}")


def get_bettors(n: int, homogeneous: bool = False) -> list[Bettor]:
    """
    Create a list of bettors.

    Args:
        n:
            Total number of agents in the market.

        homogeneous:
            If True, then every bettor of the same archetype has the same
            parameter values.

            If False, then every bettor has individually drawn parameters
            from an archetype-specific distribution.

    Returns:
        bettors:
            A list of Bettor objects.

    Notes:
        The number of agents of each archetype is drawn from a multinomial
        distribution using the market composition probabilities RHO.
    """

    if n <= 0:
        raise ValueError("n must be a positive integer.")

    _check_rho(RHO)

    archetypes = list(RHO.keys())
    probs = np.array([RHO[name] for name in archetypes], dtype=float)

    counts = np.random.multinomial(n=n, pvals=probs)

    bettors = []
    bettor_id = 1

    for archetype, count in zip(archetypes, counts):

        if homogeneous:
            shared_params = _fixed_params(archetype)

        for _ in range(count):

            if homogeneous:
                params = shared_params.copy()
            else:
                params = _random_params(archetype)

            bettor = _make_bettor(
                archetype=archetype,
                bettor_id=bettor_id,
                params=params,
            )

            bettors.append(bettor)
            bettor_id += 1

    np.random.shuffle(bettors)

    return bettors