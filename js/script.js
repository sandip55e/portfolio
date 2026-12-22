document.documentElement.classList.add('js');

/* ---- Edit these ---- */
const EMAIL = 'hello@example.com';

// Sample projects: replace with your own, and set real demo/code URLs.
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
function renderProjects(items) {
  list.innerHTML = items.map((p) => `
  <li data-type="${esc(p.type)}">
    <div class="shot">${thumb(LAYOUTS[p.layout] ? p.layout : 'grid')}</div>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.text)}</p>
    <p class="stack">${esc(p.stack || '')}</p>
    ${p.demo ? `<a href="${esc(p.demo)}">Live demo</a>` : ''}
    ${p.code ? `<a href="${esc(p.code)}">Source code</a>` : ''}
  </li>`).join('');
}
renderProjects(FALLBACK_PROJECTS);
// Replace the samples with projects from the database (Supabase) when available.
fetch('/api/projects')
  .then((r) => (r.ok ? r.json() : []))
  .then((rows) => {
    if (!rows.length) return;
    renderProjects(rows.map((r) => ({ title: r.title, type: r.type, layout: r.layout, text: r.description, stack: r.stack, demo: r.demo_url, code: r.code_url })));
    const active = document.querySelector('[data-filter][aria-pressed=true]');
    if (active && active.dataset.filter !== 'all') active.click();
  })
  .catch(() => {});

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
  status.textContent = available ? 'Available for work' : 'Busy building';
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

/* ---- Contact form: validate, then open the visitor's email app ---- */
const form = $('#contactForm');
$('#emailLink').href = `mailto:${EMAIL}`;
$('#emailLink').textContent = EMAIL;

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
    status.textContent = 'Message sent. I will reply to your email soon.';
  } catch (err) {
    status.textContent = `${err.message} You can also email ${EMAIL}.`;
  } finally {
    btn.disabled = false;
  }
});

/* ---- WhatsApp button: number is set in Supabase (settings > whatsapp_number) ---- */
fetch('/api/settings')
  .then((r) => (r.ok ? r.json() : {}))
  .then(({ whatsapp }) => {
    if (!whatsapp) return;
    const a = $('#waBtn');
    a.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi Sandip, I found your portfolio and would like to talk about a project.')}`;
    a.hidden = false;
  })
  .catch(() => {});

$('#year').textContent = new Date().getFullYear();
