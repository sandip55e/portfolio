const $ = (s) => document.querySelector(s);

/* [path, label, kind] — kind: text (default), area, check, range, theme, image */
const TABS = {
  General: [['meta.title', 'Browser tab title'], ['meta.description', 'Search description', 'area'],
    ['brand.first', 'Brand name: first word'], ['brand.last', 'Brand name: highlighted word'],
    ['brand.logoMark', 'Small logo (header, hero card, tab icon)', 'image'], ['brand.logo', 'Large logo (footer)', 'image'],
    ['nav.work', 'Menu: work'], ['nav.skills', 'Menu: skills'], ['nav.journey', 'Menu: journey'], ['nav.hire', 'Menu: button']],
  Hero: [['hero.title', 'Headline', 'area'], ['hero.text', 'Intro text', 'area'], ['hero.primary', 'Main button'], ['hero.secondary', 'Second button'],
    ['hero.cardName', 'Demo card: name'], ['hero.cardCut', 'Demo card: corner cut (0 to 36)', 'range'], ['hero.cardTheme', 'Demo card: theme', 'theme'],
    ['hero.cardAvailable', 'I am available for work', 'check'], ['hero.availableText', 'Text when available'], ['hero.busyText', 'Text when busy']],
  Projects: [['work.heading', 'Section heading'], ['work.all', 'Filter: all'], ['work.app', 'Filter: web apps'], ['work.dashboard', 'Filter: dashboards'],
    ['work.ui', 'Filter: UI libraries'], ['work.demo', 'Demo link text'], ['work.code', 'Code link text']],
  Skills: [['skills.heading', 'Section heading']],
  Journey: [['journey.heading', 'Section heading']],
  Contact: [['contact.heading', 'Heading', 'area'], ['contact.text', 'Text before the email address', 'area'], ['contact.email', 'Your email'],
    ['contact.nameLabel', 'Form: name label'], ['contact.emailLabel', 'Form: email label'], ['contact.messageLabel', 'Form: message label'],
    ['contact.button', 'Form: button'], ['contact.success', 'Form: success message'],
    ['contact.whatsapp', 'WhatsApp number (country code + number, blank hides the button)'], ['contact.whatsappMessage', 'WhatsApp opening message', 'area']],
  Footer: [['footer.name', 'Copyright name'], ['footer.top', '"Back to top" link text']],
  Messages: []
};
const LISTS = {
  Skills: { path: 'skills', noun: 'skill group', fields: [['title', 'Group name'], ['text', 'Skills', 'area']] },
  Journey: { path: 'journey', noun: 'step', fields: [['period', 'Dates'], ['title', 'Role or course'], ['text', 'Description', 'area']] }
};

let content;
let tab = 'General';
let dirty = false;

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c !== null && c !== false));
  return node;
}
const button = (label, onclick, className = '') => el('button', { type: 'button', textContent: label, onclick, className });

let toastTimer;
function toast(text, bad = false) {
  const t = $('#toast');
  t.textContent = text;
  t.className = bad ? 'bad' : '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.textContent = ''; }, 4000);
}

async function api(url, method = 'GET', body) {
  const res = await fetch(url, {
    method, cache: 'no-store',
    headers: method === 'GET' ? {} : { 'Content-Type': 'application/json' },
    body: method === 'GET' ? undefined : JSON.stringify(body || {})
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Keep unsaved edits on screen underneath, so signing in again loses nothing.
    if (res.status === 401 && url !== '/api/login') showLogin();
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
// Run an action and show any failure.
const attempt = async (fn) => { try { await fn(); } catch (err) { toast(err.message, true); } };

function markDirty(value = true) {
  dirty = value;
  $('#dirty').textContent = value ? 'You have unsaved changes' : 'All changes saved';
}

async function upload(file) {
  if (file.size > 2 * 1024 * 1024) throw new Error('Image must be under 2 MB.');
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
  return (await api('/api/upload', 'POST', { data })).url;
}

// One labelled input bound to obj[key].
function field(obj, key, label, kind = 'text', changed = markDirty) {
  const set = (v) => { obj[key] = v; changed(); };
  if (kind === 'check') {
    return el('label', { className: 'check' }, el('input', { type: 'checkbox', checked: obj[key], onchange: (e) => set(e.target.checked) }), label);
  }
  if (kind === 'image') {
    const src = () => (/^assets\//.test(obj[key]) ? `/${obj[key]}` : obj[key] || '');
    const img = el('img', { className: 'preview-img', alt: '', src: src(), hidden: !obj[key] });
    const input = el('input', {
      type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif',
      onchange: (e) => attempt(async () => {
        if (!e.target.files[0]) return;
        toast('Uploading...');
        set(await upload(e.target.files[0]));
        img.src = src();
        img.hidden = false;
        toast('Uploaded. Now save to publish it.');
      })
    });
    return el('label', {}, label, img, input);
  }
  let input;
  if (kind === 'theme') {
    input = el('select', {}, ...['ink', 'ember', 'paper'].map((v) => el('option', { value: v, textContent: v })));
  } else if (kind === 'area') {
    input = el('textarea', {});
  } else {
    input = el('input', { type: kind === 'range' ? 'number' : 'text' });
    if (kind === 'range') Object.assign(input, { min: 0, max: 36 });
  }
  input.value = obj[key] ?? '';
  input.oninput = () => set(kind === 'range' ? Number(input.value) : input.value);
  return el('label', {}, label, input);
}

const move = (items, i, step) => {
  const [item] = items.splice(i, 1);
  items.splice(i + step, 0, item);
  markDirty();
  render();
};

function listEditor({ path, noun, fields }) {
  const items = content[path].items;
  return el('div', {},
    ...items.map((item, i) => el('div', { className: 'card' },
      el('div', { className: 'row between' }, el('h2', { textContent: `${noun[0].toUpperCase()}${noun.slice(1)} ${i + 1}` }),
        el('div', { className: 'row' },
          Object.assign(button('Move up', () => move(items, i, -1)), { disabled: i === 0 }),
          Object.assign(button('Move down', () => move(items, i, 1)), { disabled: i === items.length - 1 }),
          button('Remove', () => { items.splice(i, 1); markDirty(); render(); }, 'danger'))),
      ...fields.map(([key, label, kind]) => field(item, key, label, kind)))),
    button(`Add ${noun}`, () => { items.push(Object.fromEntries(fields.map(([k]) => [k, '']))); markDirty(); render(); }));
}

function projectCard(p, reload) {
  const data = { title: '', type: 'app', layout: 'grid', description: '', stack: '', demo_url: '', code_url: '', sort_order: 0, published: true, ...p };
  // Leave image_url out unless the database has it or an image gets chosen.
  if (data.image_url === null) data.image_url = '';
  const status = el('span', { className: 'hint' });
  const changed = () => { status.textContent = 'Not saved yet'; };
  const f = (key, label, kind) => field(data, key, label, kind, changed);
  const select = (key, label, options) => {
    const input = el('select', {}, ...options.map(([v, t]) => el('option', { value: v, textContent: t })));
    input.value = data[key];
    input.onchange = () => { data[key] = input.value; changed(); };
    return el('label', {}, label, input);
  };
  const save = button(p.id ? 'Save project' : 'Create project', () => attempt(async () => {
    save.disabled = true;
    try {
      const body = { ...data };
      if (body.image_url === '' && !p.image_url) delete body.image_url;
      await api(p.id ? `/api/projects?id=${p.id}` : '/api/projects', p.id ? 'PUT' : 'POST', body);
      toast('Project saved. It is live on the site.');
      status.textContent = '';
      // Only reload for a new project, so edits on other cards are not lost.
      if (!p.id) await reload();
    } finally { save.disabled = false; }
  }), 'primary');

  const card = el('div', { className: 'card project' },
    f('title', 'Title'), f('description', 'Description', 'area'), f('stack', 'Tech stack'),
    el('div', { className: 'grid2' },
      select('type', 'Category', [['app', 'Web app'], ['dashboard', 'Dashboard'], ['ui', 'UI library']]),
      select('layout', 'Drawing (used when no image)', [['grid', 'Grid'], ['chart', 'Chart'], ['kit', 'UI kit'], ['board', 'Board']]),
      f('demo_url', 'Live demo link'), f('code_url', 'Source code link'),
      f('sort_order', 'Order (lower shows first)')),
    f('image_url', 'Screenshot (optional)', 'image'),
    data.image_url ? button('Remove screenshot', (e) => { data.image_url = ''; e.target.previousSibling.querySelector('img').hidden = true; changed(); }) : null,
    f('published', 'Show on the site', 'check'),
    el('div', { className: 'row' }, save,
      p.id ? button('Delete', () => attempt(async () => {
        if (!confirm(`Delete "${data.title}"? This cannot be undone.`)) return;
        await api(`/api/projects?id=${p.id}`, 'DELETE');
        card.remove();
        toast('Project deleted.');
      }), 'danger') : button('Cancel', () => card.remove()),
      status));
  return card;
}

// Project cards are kept between tab switches so unsaved typing survives.
let projectBox;
function projects() {
  if (projectBox) return projectBox;
  const box = el('div', {}, el('p', { textContent: 'Loading projects...' }));
  const load = () => attempt(async () => {
    const rows = await api('/api/projects?all=1');
    const list = el('div', {}, ...rows.map((p) => projectCard(p, load)));
    box.replaceChildren(
      el('h2', { textContent: 'Projects' }),
      el('p', { className: 'hint', textContent: 'Each project has its own save button.' }),
      list,
      button('Add project', () => {
        const card = projectCard({ sort_order: rows.length + 1 }, load);
        list.append(card);
        card.querySelector('input').focus();
      }));
  });
  load();
  projectBox = box;
  return box;
}

function messages() {
  const box = el('div', {}, el('p', { textContent: 'Loading messages...' }));
  const load = () => attempt(async () => {
    const rows = await api('/api/messages');
    box.replaceChildren(
      el('div', { className: 'row between' }, el('h2', { textContent: 'Contact messages' }), button('Refresh', load)),
      ...(rows.length ? rows.map((m) => el('article', { className: m.read ? 'card' : 'card unread' },
        el('strong', { textContent: m.name }), ' · ',
        el('a', { href: `mailto:${m.email}`, textContent: m.email }),
        el('p', { className: 'hint', textContent: new Date(m.created_at).toLocaleString(), style: 'margin:4px 0' }),
        el('p', { className: 'message', textContent: m.message }),
        el('div', { className: 'row' },
          button(m.read ? 'Mark unread' : 'Mark read', () => attempt(async () => { await api(`/api/messages?id=${m.id}`, 'PUT', { read: !m.read }); await load(); })),
          button('Delete', () => attempt(async () => {
            if (!confirm('Delete this message?')) return;
            await api(`/api/messages?id=${m.id}`, 'DELETE');
            await load();
          }), 'danger')))) : [el('p', { textContent: 'No messages yet.' })]));
  });
  load();
  return box;
}

function render() {
  $('#tabs').replaceChildren(...Object.keys(TABS).map((name) => {
    const b = button(name, () => { tab = name; render(); window.scrollTo(0, 0); });
    if (name === tab) b.setAttribute('aria-current', 'page');
    return b;
  }));
  const fields = TABS[tab].map(([path, label, kind]) => {
    const [group, key] = path.split('.');
    return field(content[group], key, label, kind);
  });
  $('#panel').replaceChildren(...[
    fields.length ? el('div', { className: 'card' }, el('h2', { textContent: tab === 'Projects' ? 'Section text' : tab }), ...fields) : null,
    tab === 'Projects' ? el('p', { className: 'hint', textContent: 'Save section text with the button at the bottom.' }) : null,
    tab === 'Projects' ? projects() : null,
    LISTS[tab] ? listEditor(LISTS[tab]) : null,
    tab === 'Messages' ? messages() : null
  ].filter(Boolean));
  $('#savebar').hidden = tab === 'Messages';
}

function showLogin() {
  $('#app').hidden = true;
  $('#login').hidden = false;
}

async function showApp() {
  if (!content) content = await api('/api/content');
  $('#login').hidden = true;
  $('#app').hidden = false;
  render();
}

$('#login').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button');
  btn.disabled = true;
  $('#loginError').textContent = '';
  api('/api/login', 'POST', { username: form.username.value, password: form.password.value })
    .then(() => { form.reset(); return showApp(); })
    .catch((err) => { $('#loginError').textContent = err.message; })
    .finally(() => { btn.disabled = false; });
});

$('#save').addEventListener('click', () => attempt(async () => {
  $('#save').disabled = true;
  try {
    content = await api('/api/content', 'PUT', content);
    markDirty(false);
    render();
    toast('Saved. Refresh the site to see it.');
  } finally { $('#save').disabled = false; }
}));

$('#logout').addEventListener('click', () => attempt(async () => {
  if (dirty && !confirm('You have unsaved changes. Sign out anyway?')) return;
  await api('/api/login', 'DELETE');
  dirty = false;
  location.reload();
}));

window.addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

attempt(async () => {
  const { signedIn } = await api('/api/login');
  if (signedIn) await showApp(); else showLogin();
});
