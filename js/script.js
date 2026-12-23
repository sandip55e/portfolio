document.documentElement.classList.add('js');

/* Text, images and projects are edited in the admin panel (/admin). */
let content = null;
let EMAIL = 'hello@example.com';

// Shown only if the database cannot be reached.
const FALLBACK_PROJECTS = [
  { title: 'ShopSwift storefront', type: 'app', layout: 'grid',
    text: 'An online store with product search, a persistent cart and a three-step checkout.',
    stack: 'React, Redux Toolkit, Stripe', demo: '', code: '' },
  { title: 'PulseBoard analytics', type: 'dashboard', layout: 'chart',
    text: 'A live metrics dashboard with date filters, sortable tables and CSV export.',
    stack: 'React, TypeScript, TanStack Query', demo: '', code: '' },
  { title: 'Ember UI kit', type: 'ui', layout: 'kit',
    text: 'A set of accessible, themeable components with keyboard support and docs.',
    stack: 'React, Storybook, Testing Library', demo: '', code: '' },
  { title: 'TaskFlow planner', type: 'app', layout: 'board',
    text: 'A drag-and-drop task board that keeps working offline.',
    stack: 'Next.js, Zustand, IndexedDB', demo: '', code: '' }
];

const $ = (s) => document.querySelector(s);
const esc = (s) => s.replace(/[&<>"{}]/g, (c) => `&#${c.charCodeAt(0)};`);

/* ---- Project thumbnails: simple wireframes drawn in SVG ---- */
const rect = (x, y, w, h, fill = '#e4e4e6') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const LAYOUTS = {
  grid: [0, 1, 2].map((i) => rect(20 + i * 124, 52, 112, 90) + rect(20 + i * 124, 150, 80, 9, '#0a0a0a') + rect(20 + i * 124, 168, 50, 9, '#ff8a00')).join(''),
  chart: rect(20, 52, 80, 150) + [60, 95, 75, 120, 105, 140].map((h, i) => rect(122 + i * 44, 195 - h, 28, h, i === 5 ? '#ff2d00' : '#0a0a0a')).join(''),
  kit: rect(20, 56, 130, 36, '#0a0a0a') + rect(164, 56, 130, 36, '#ff8a00') + rect(20, 108, 274, 32) + rect(20, 154, 36, 36, '#ff2d00') + rect(68, 154, 36, 36, '#ffc400') + rect(116, 154, 36, 36, '#0a0a0a') + rect(310, 56, 70, 134),
  board: [0, 1, 2].map((i) => rect(20 + i * 124, 52, 112, 150) + rect(28 + i * 124, 62, 96, 36, '#fff') + (i < 2 ? rect(28 + i * 124, 106, 96, 36, i ? '#ff8a00' : '#fff') : '')).join('')
};
const thumb = (layout) => `<svg viewBox="0 0 400 210" aria-hidden="true">${rect(0, 0, 400, 210, '#fff')}${rect(20, 18, 70, 12, '#0a0a0a')}${rect(330, 18, 50, 12, '#ff2d00')}${LAYOUTS[layout]}</svg>`;

const list = $('#projects');
const safeUrl = (u) => /^https?:\/\//i.test(u || '');
function renderProjects(items) {
  list.innerHTML = items.map((p) => `
  <li data-type="${esc(p.type)}">
    <div class="shot">${p.image ? `<img src="${esc(p.image)}" alt="">` : thumb(LAYOUTS[p.layout] ? p.layout : 'grid')}</div>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.text)}</p>
    <p class="stack">${esc(p.stack || '')}</p>
    ${safeUrl(p.demo) ? `<a href="${esc(p.demo)}">${esc(content?.work.demo ?? 'Live demo')}</a>` : ''}
    ${safeUrl(p.code) ? `<a href="${esc(p.code)}">${esc(content?.work.code ?? 'Source code')}</a>` : ''}
  </li>`).join('');
}
const filterButtons = document.querySelectorAll('[data-filter]');
filterButtons.forEach((btn) => btn.addEventListener('click', () => {
  filterButtons.forEach((b) => b.setAttribute('aria-pressed', b === btn));
  const { filter } = btn.dataset;
  let shown = 0;
  [...list.children].forEach((li) => {
    li.hidden = filter !== 'all' && li.dataset.type !== filter;
    if (!li.hidden) shown++;
  });
  $('#filterStatus').textContent = `Showing ${shown} project${shown === 1 ? '' : 's'}`;
}));

/* ---- Hero playground: one state object, one render, like React ---- */
const state = { name: 'Sandip Paul', cut: 22, theme: 'ink', available: true };

function render() {
  const { name, cut, theme, available } = state;
  const card = $('#devCard');
  card.className = `dev-card ${theme}`;
  card.style.setProperty('--cut', `${cut}px`);
  $('#cardName').textContent = name || 'Your name';
  const status = $('#cardStatus');
  status.textContent = available ? content?.hero.availableText ?? 'Available for work' : content?.hero.busyText ?? 'Busy building';
  status.classList.toggle('off', !available);

  const val = (v) => `<span class="val">${v}</span>`;
  $('#jsx').innerHTML = [
    `<span class="tag">&lt;DevCard</span>`,
    `  name=${val(`"${esc(name)}"`)}`,
    `  cut=${val(`{${cut}}`)}`,
    `  theme=${val(`"${theme}"`)}`,
    `  available=${val(`{${available}}`)}`,
    `<span class="tag">/&gt;</span>`
  ].join('\n');
}

const setState = (patch) => { Object.assign(state, patch); render(); };
$('#propName').addEventListener('input', (e) => setState({ name: e.target.value }));
$('#propCut').addEventListener('input', (e) => setState({ cut: Number(e.target.value) }));
$('#propOpen').addEventListener('change', (e) => setState({ available: e.target.checked }));
document.querySelectorAll('[name=theme]').forEach((r) =>
  r.addEventListener('change', () => setState({ theme: r.value })));
render();

/* ---- Mobile menu ---- */
const menuBtn = $('.menu-btn');
const nav = $('#nav');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Close' : 'Menu';
};
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});

/* ---- Highlight the section being read ---- */
const links = [...nav.querySelectorAll('a:not(.btn)')];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    const link = links.find((a) => a.hash === `#${en.target.id}`);
    if (!link) return;
    if (en.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section').forEach((s) => observer.observe(s));

/* ---- Contact form: validate, then save the message ---- */
const form = $('#contactForm');

function validate(field) {
  let message = '';
  if (!field.value.trim()) message = `Enter your ${field.name}.`;
  else if (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(field.value.trim())) message = 'Enter an email like name@domain.com.';
  field.setAttribute('aria-invalid', Boolean(message));
  field.setAttribute('aria-describedby', `${field.id}-error`);
  $(`#${field.id}-error`).textContent = message;
  return !message;
}

form.addEventListener('input', (e) => {
  if (e.target.getAttribute('aria-invalid') === 'true') validate(e.target);
});
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fields = [...form.querySelectorAll('input[name=name], input[name=email], textarea')];
  const bad = fields.filter((f) => !validate(f));
  if (bad.length) { bad[0].focus(); return; }
  const [name, email, message] = fields.map((f) => f.value.trim());
  const btn = form.querySelector('button');
  const status = $('#formStatus');
  btn.disabled = true;
  status.textContent = 'Sending...';
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message, website: form.website.value })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong.');
    form.reset();
    status.textContent = content?.contact.success ?? 'Message sent. I will reply to your email soon.';
  } catch (err) {
    status.textContent = `${err.message} You can also email ${EMAIL}.`;
  } finally {
    btn.disabled = false;
  }
});

/* ---- Content from the admin panel ---- */
function applyContent(c) {
  content = c;
  const get = (path) => path.split('.').reduce((o, k) => o?.[k], c);
  document.querySelectorAll('[data-c]').forEach((el) => { el.textContent = get(el.dataset.c) ?? el.textContent; });
  document.querySelectorAll('[data-img]').forEach((el) => { el.src = get(el.dataset.img) || el.src; });

  const fullName = `${c.brand.first} ${c.brand.last}`.trim();
  document.title = c.meta.title;
  $('meta[name=description]').content = c.meta.description;
  $('link[rel=icon]').href = c.brand.logoMark;
  $('.brand').setAttribute('aria-label', `${fullName}, back to top`);
  $('[data-img="brand.logo"]').alt = `${fullName} logo`;

  $('#skillList').innerHTML = c.skills.items.map((i) => `<div><dt>${esc(i.title)}</dt><dd>${esc(i.text)}</dd></div>`).join('');
  $('#timeline').innerHTML = c.journey.items.map((i) => `<li><time>${esc(i.period)}</time><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></li>`).join('');

  const h = c.hero;
  $('#propName').value = h.cardName;
  $('#propCut').value = h.cardCut;
  $('#propOpen').checked = h.cardAvailable;
  $(`[name=theme][value=${h.cardTheme}]`).checked = true;
  setState({ name: h.cardName, cut: h.cardCut, theme: h.cardTheme, available: h.cardAvailable });

  EMAIL = c.contact.email;
  $('#emailLink').href = `mailto:${EMAIL}`;
  $('#emailLink').textContent = EMAIL;

  const wa = $('#waBtn');
  wa.hidden = !c.contact.whatsapp;
  if (c.contact.whatsapp) wa.href = `https://wa.me/${c.contact.whatsapp}?text=${encodeURIComponent(c.contact.whatsappMessage)}`;
}

const getJson = (url) => fetch(url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

Promise.allSettled([getJson('/api/content'), getJson('/api/projects'), getJson('/api/settings')]).then(([saved, projects, settings]) => {
  if (saved.status === 'fulfilled') applyContent(saved.value);
  // Fallback for older setups where the WhatsApp number was stored separately.
  const wa = $('#waBtn');
  if (wa.hidden) {
    const number = String(settings.status === 'fulfilled' ? settings.value?.whatsapp || '' : '').replace(/\D/g, '');
    if (number) {
      wa.hidden = false;
      wa.href = `https://wa.me/${number}?text=${encodeURIComponent(content?.contact.whatsappMessage || 'Hi Sandip, I found your portfolio and would like to talk about a project.')}`;
    }
  }
  renderProjects(projects.status === 'fulfilled'
    ? projects.value.map((r) => ({ title: r.title, type: r.type, layout: r.layout, text: r.description, stack: r.stack, demo: r.demo_url, code: r.code_url, image: r.image_url }))
    : FALLBACK_PROJECTS);
  const active = document.querySelector('[data-filter][aria-pressed=true]');
  if (active && active.dataset.filter !== 'all') active.click();
  document.documentElement.classList.remove('loading');
  // The page height may have changed, so re-apply a #section link.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
});

$('#year').textContent = new Date().getFullYear();
