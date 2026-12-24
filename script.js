'use strict';

/* EDIT THESE VALUES FIRST. Use public-facing URLs only. Blank values stay hidden. */
const PROFILE = {
  email: '',                 // e.g. 'your-public-email@example.com'
  github: '',                // e.g. 'https://github.com/your-username'
  linkedin: '',              // e.g. 'https://www.linkedin.com/in/your-name/'
  resume: '',                // Set to 'assets/resume.pdf' AFTER uploading your PDF.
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
    code: '', demo: '', image: ''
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
  for (const [label, url] of [['Source code ↗', p.code], ['View project ↗', p.demo]]) {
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

/* Abstract mathematical contour study — purely decorative, no external assets. */
function drawHero(time = 0) {
  const canvas = $('#hero-plot');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#e5e7da'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#b6bfae45'; ctx.lineWidth = 1;
  for (let x = 35; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for (let y = 35; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  ctx.save();
  ctx.translate(w*.5, h*.49);
  ctx.rotate(-.22);
  for (let i = 0; i < 31; i++) {
    const base = 34 + i*8.9;
    ctx.beginPath();
    for (let j = 0; j <= 220; j++) {
      const a = j/220 * Math.PI*2;
      const r = base * (1 + .22*Math.sin(3*a + i*.10 + time) + .13*Math.cos(5*a-i*.07));
      const x = r*Math.cos(a) + 26*Math.sin(i*.14);
      const y = r*Math.sin(a)*.84 + 22*Math.cos(i*.16);
      if (j === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.closePath(); ctx.strokeStyle = i%5===0 ? '#4b674f' : '#6e8369b8';
    ctx.lineWidth = i%5===0 ? 1.8 : 1.15; ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle='#71806a80'; ctx.setLineDash([4,6]); ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(w/2,30);ctx.lineTo(w/2,h-30);ctx.moveTo(30,h/2);ctx.lineTo(w-30,h/2);ctx.stroke();ctx.setLineDash([]);
}
drawHero();
if (!reducedMotion) {
  let heroVisible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { heroVisible = entries[0].isIntersecting; }).observe($('.plot-wrap'));
  let last = 0;
  function animate(t) {
    if (heroVisible && !document.hidden && t-last > 45) { drawHero(Math.sin(t/6500)*.19); last=t; }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
function drawSimulation(){
  const canvas = $('#simulation-plot'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h); ctx.lineWidth=1; ctx.strokeStyle='#e4e6d924';
  for(let y=40;y<h-25;y+=45){ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(w-20,y);ctx.stroke()}
  for(let x=25;x<w-15;x+=70){ctx.beginPath();ctx.moveTo(x,28);ctx.lineTo(x,h-26);ctx.stroke()}
  for (const [color, phase, shift] of [['#b0bf91',0,0],['#d7a889',1.8,24]]){
    ctx.beginPath();
    for(let x=25;x<w-20;x++){
      const t=(x-25)/(w-45);
      const y=h-40-t*(h-85)+Math.sin(t*19+phase)*18+Math.sin(t*52+phase)*8+shift;
      x===25?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
  }
}
drawSimulation();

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
