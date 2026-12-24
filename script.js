'use strict';

/* EDIT THESE VALUES FIRST. Use public-facing URLs only. Blank values stay hidden. */
const PROFILE = {
  email: '',                 // e.g. 'your-public-email@example.com'
  github: '',                // e.g. 'https://github.com/your-username'
  linkedin: '',              // e.g. 'https://www.linkedin.com/in/your-name/'
  resume: 'assets/resume LYDIA CHEN.pdf',                // Set to 'assets/resume.pdf' AFTER uploading your PDF.
  artwork: {
    illustration: '',        // e.g. 'assets/illustration.jpg'
    gameArt: '',
    design: ''
  }
};

/* Edit project descriptions and add real links. Blank links are hidden. */
const PROJECTS = {
  visualization: {
    title: 'Data Visualization Recommender',
    category: 'Software · Data visualization',
    intro: 'A student-oriented tool designed to turn user-entered data and analytical goals into chart recommendations.',
    highlights: ['Step-by-step data and goal entry', 'Rules-based ranking of visualization types', 'Focus on clear and accessible data presentation'],
    tools: ['JavaScript', 'HTML / CSS', 'Data visualization', 'Rule-based logic'],
    code: '', demo: '', image: ''
  },
  simulation: {
    title: 'Betting Archetype Simulation',
    category: 'Mathematics · Python',
    intro: 'A modelling project exploring how different bettor archetypes can influence the behavior of simulated betting markets.',
    highlights: ['Object-oriented models of different bettor behaviors', 'Monte Carlo simulation and parameter-based experiments', 'Analysis of outcomes across repeated scenarios'],
    tools: ['Python', 'NumPy', 'Monte Carlo', 'Statistical modelling'],
    code: '', demo: '',
    image: 'assets/projects/betting-simulation/simulation-results.png',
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
    code: '', demo: '', image: ''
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
    image.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
    if ($$('.art-media img').length === $$('.art-media').length) $('#art-note').hidden = true;
  });
  image.src = source;
}
$$('[data-art]').forEach(el => {
  replaceCover(el, PROFILE.artwork[el.dataset.art], el.closest('article').querySelector('h3').textContent);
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
window.addEventListener('resize', () => { if (window.innerWidth > 680) closeMenu(); });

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
  $('.dialog-close').focus();
}));
$('.dialog-close').addEventListener('click', () => dialog.close());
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
