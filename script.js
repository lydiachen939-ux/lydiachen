'use strict';

/* EDIT THESE VALUES FIRST. Use public-facing URLs only. Blank values stay hidden. */
const PROFILE = {
  email: 'lydiachen939@gmail.com',                 // e.g. 'your-public-email@example.com'
  github: 'https://github.com/lydiachen939-ux',                // e.g. 'https://github.com/your-username'
  linkedin: 'https://www.linkedin.com/in/lydia-chen-a73168305/',              // e.g. 'https://www.linkedin.com/in/your-name/'
  resume: 'assets/resume LYDIA CHEN.pdf'
};

/* Edit project descriptions and add real links. Blank links are hidden. */
const PROJECTS = {
  resourceAllocation: {
    title: 'Emergency Resource Allocation Simulator',
    category: 'Software · Simulation',
    intro: 'An interactive Streamlit app for exploring emergency resource allocation when supplies are limited.',
    highlights: ['Simulate emergency resource allocation', 'Explore allocation decisions under resource constraints'],
    tools: ['Streamlit', 'Simulation'],
    code: '', demo: '', image: '',
    resources: [['Open simulator', 'https://resource-simulator.streamlit.app/']]
  },
  simulation: {
    title: 'Betting Archetype Simulation Research',
    category: 'Mathematics · Python',
    intro: 'A modelling project exploring how different bettor archetypes can influence the behavior of simulated betting markets. I worked with a PhD student and another undergraduate student on this research.',
    highlights: ['Object-oriented models of different bettor behaviors', 'Monte Carlo simulation and parameter-based experiments', 'Analysis of outcomes across repeated scenarios'],
    tools: ['Python', 'NumPy', 'Monte Carlo', 'Statistical modelling'],
    code: '', demo: '',
    image: '',
    resources: [
      ['View source code', 'assets/projects/betting-simulation/source.html'],
      ['Project PDF', 'assets/projects/betting-simulation/devigging-odds.pdf'],
      ['Download notebook and Python source', 'assets/projects/betting-simulation/simulator-source.zip']
    ]
  },
  game: {
    title: '2D Exploration Game',
    category: 'Game development · Godot',
    intro: 'A portfolio game project exploring a hand-drawn, side-scrolling world with real-time interaction and combat.',
    highlights: ['Connected areas and exploration', 'Interactive NPCs, collectibles, and weapon systems', 'Scene organization, game state, and interface design'],
    tools: ['Godot', 'GDScript', '2D art', 'Game systems'],
    code: '', demo: 'https://lydiachen939-ux.github.io/map/', image: ''
  },
  web: {
    title: 'Dayuan Design Website Prototype',
    category: 'Web development · JavaScript',
    intro: 'A web prototype exploring a dynamic project showcase for a design studio.',
    highlights: ['Data-driven gallery and category filtering', 'Image transitions and interactive navigation', 'Project detail modal and keyboard interaction'],
    tools: ['HTML', 'CSS', 'JavaScript', 'Responsive design'],
    code: '', demo: '', image: ''
  }
};

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#year').textContent = new Date().getFullYear();

function enableLink(id, url) {
  if (!url) return false;
  const link = $(id);
  link.href = url;
  link.hidden = false;
  if (/^https?:\/\//i.test(url)) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  return true;
}
const contactCount = [
  enableLink('#email-link', PROFILE.email ? 'mailto:' + PROFILE.email : ''),
  enableLink('#github-link', PROFILE.github),
  enableLink('#linkedin-link', PROFILE.linkedin)
].filter(Boolean).length;
$('#contact-placeholder').hidden = contactCount > 0;
enableLink('#resume-download', PROFILE.resume);
$('#print-resume').addEventListener('click', () => window.print());

function replaceCover(container, source, alt) {
  if (!source) return;
  const image = new Image();
  image.alt = alt;
  image.loading = 'lazy';
  image.addEventListener('load', () => {
    container.replaceChildren(image);
  });
  image.src = source;
}
const allArtworksButton = $('.all-artworks');
const extraArtworks = $$('[data-extra-artwork]');
allArtworksButton.hidden = false;
allArtworksButton.addEventListener('click', () => {
  const expanded = allArtworksButton.getAttribute('aria-expanded') === 'true';
  extraArtworks.forEach(card => { card.hidden = expanded; });
  allArtworksButton.setAttribute('aria-expanded', String(!expanded));
  allArtworksButton.textContent = expanded ? 'All Artworks' : 'Show Featured Artworks';
  if (expanded) {
    $('#art').scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' });
  } else {
    $('.art-media', extraArtworks[0]).focus();
  }
});

const artDialog = $('#art-dialog');
const artDialogImage = $('#art-dialog-image');
const artViewport = $('.art-viewport', artDialog);
const artZoomOut = $('#art-zoom-out');
const artZoomIn = $('#art-zoom-in');
const artZoomLevels = [1, 1.5, 2, 3, 4];
let artZoomIndex = 0;

function resizeArtwork() {
  if (!artDialog.open || !artDialogImage.naturalWidth) return;
  const width = artViewport.clientWidth;
  const height = artViewport.clientHeight;
  const centerX = (artViewport.scrollLeft + width / 2) / artViewport.scrollWidth;
  const centerY = (artViewport.scrollTop + height / 2) / artViewport.scrollHeight;
  const fit = Math.min(width / artDialogImage.naturalWidth, height / artDialogImage.naturalHeight);
  const scale = fit * artZoomLevels[artZoomIndex];
  artDialogImage.style.width = Math.floor(artDialogImage.naturalWidth * scale) + 'px';
  artDialogImage.style.height = Math.floor(artDialogImage.naturalHeight * scale) + 'px';
  artViewport.scrollLeft = artViewport.scrollWidth * centerX - width / 2;
  artViewport.scrollTop = artViewport.scrollHeight * centerY - height / 2;
}

function setArtworkZoom(index) {
  artZoomIndex = Math.max(0, Math.min(index, artZoomLevels.length - 1));
  artZoomOut.disabled = artZoomIndex === 0;
  artZoomIn.disabled = artZoomIndex === artZoomLevels.length - 1;
  resizeArtwork();
}

artZoomOut.addEventListener('click', () => setArtworkZoom(artZoomIndex - 1));
artZoomIn.addEventListener('click', () => setArtworkZoom(artZoomIndex + 1));
$('#art-zoom-fit').addEventListener('click', () => setArtworkZoom(0));
artDialogImage.addEventListener('load', resizeArtwork);
if ('ResizeObserver' in window) {
  new ResizeObserver(resizeArtwork).observe(artViewport);
} else {
  window.addEventListener('resize', resizeArtwork);
}

let lastArtworkLink = null;

$$('.art-media').forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  lastArtworkLink = link;
  const title = $('img', link).alt;
  $('#art-dialog-title').textContent = title;
  artDialogImage.alt = title;
  artDialogImage.removeAttribute('style');
  artDialogImage.src = link.href;
  artDialog.showModal();
  setArtworkZoom(0);
  document.body.style.overflow = 'hidden';
}));

artDialog.addEventListener('click', event => {
  if (event.target === artDialog) artDialog.close();
});
artDialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  lastArtworkLink?.focus();
});
$$('.project-open').forEach(el => {
  const p = PROJECTS[el.dataset.project];
  replaceCover($('.project-cover', el), p.image, p.title + ' project preview');
});

const menu = $('.menu-toggle');
const nav = $('#navigation');
function closeMenu() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  menu.querySelector('span').textContent = '+';
}
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? '−' : '+';
});
$$('nav a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); }
});
document.addEventListener('click', e => {
  if (!e.target.closest('.site-header')) closeMenu();
});
window.addEventListener('resize', () => { if (window.innerWidth > 760) closeMenu(); });

const filters = $$('.filter');
const projects = $$('.project');
filters.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  filters.forEach(b => {
    const current = b === button;
    b.classList.toggle('active', current);
    b.setAttribute('aria-pressed', String(current));
  });
  let count = 0;
  projects.forEach(project => {
    const visible = filter === 'all' || project.dataset.category.split(' ').includes(filter);
    project.hidden = !visible;
    if (visible) count++;
  });
  $('#filter-status').textContent = 'Showing ' + count + ' ' + (count === 1 ? 'project' : 'projects');
}));

const dialog = $('#project-dialog');
let lastProjectButton = null;
$$('.project-open').forEach(button => button.addEventListener('click', () => {
  const p = PROJECTS[button.dataset.project];
  lastProjectButton = button;
  $('#dialog-category').textContent = p.category;
  $('#dialog-title').textContent = p.title;
  $('#dialog-intro').textContent = p.intro;
  $('#dialog-highlights').replaceChildren(...p.highlights.map(h => {
    const li = document.createElement('li'); li.textContent = h; return li;
  }));
  $('#dialog-tags').replaceChildren(...p.tools.map(t => {
    const s = document.createElement('span'); s.textContent = t; return s;
  }));
  const links = [];
  for (const [label, url] of [['Source code ↗', p.code], ['View project ↗', p.demo], ...(p.resources ?? [])]) {
    if (!url) continue;
    const a = document.createElement('a');
    a.textContent = label; a.href = url; a.target = '_blank';
    a.rel = 'noopener noreferrer'; a.className = 'button primary'; links.push(a);
  }
  $('#dialog-links').replaceChildren(...links);
  dialog.showModal();
  document.body.style.overflow = 'hidden';
  $('.dialog-close', dialog).focus();
}));
$('.dialog-close', dialog).addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  lastProjectButton?.focus();
});

/* Progressive enhancement: no animation or hiding for reduced-motion users. */
if (!reducedMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, {threshold:.08});
  $$('.section-heading, .about-grid, .skills-grid, .resume-layout').forEach(el => {
    if (el.getBoundingClientRect().top > window.innerHeight) {el.classList.add('js-reveal'); observer.observe(el);}
  });
}
