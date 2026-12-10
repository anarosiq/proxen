const KEY = 'proxen:resume'; // TODO (Supabase): trocar localStorage por tabela "resumes" protegida por usuário
const SECTIONS = {
  exp: { title: 'Experience', fields: [['role', 'Role'], ['company', 'Company'], ['period', 'Period'], ['desc', 'Description', true]] },
  edu: { title: 'Education', fields: [['course', 'Course'], ['school', 'Institution'], ['period', 'Period']] },
  cert: { title: 'Courses and certificates', fields: [['name', 'Course or certificate'], ['issuer', 'Issuer and year']] },
  proj: { title: 'Projects', fields: [['name', 'Name'], ['desc', 'Description', true]] },
};
const form = document.getElementById('form');
const sheet = document.getElementById('sheet');
let uid = 0;

function addEntry(type, values = {}) {
  const entry = document.createElement('div');
  entry.className = 'entry';
  entry.dataset.type = type;
  const head = document.createElement('div');
  head.className = 'entry-head';
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'btn btn-sm';
  remove.innerHTML = `${icon('trash')}Remove`;
  remove.addEventListener('click', () => { entry.remove(); render(); });
  head.append(remove);
  entry.append(head);
  SECTIONS[type].fields.forEach(([key, label, area]) => {
    const id = `f${uid++}`;
    const wrap = document.createElement('div');
    wrap.className = 'field';
    const lab = document.createElement('label');
    lab.htmlFor = id;
    lab.textContent = label;
    const input = document.createElement(area ? 'textarea' : 'input');
    input.className = 'input';
    input.id = id;
    input.dataset.key = key;
    input.value = values[key] || '';
    wrap.append(lab, input);
    entry.append(wrap);
  });
  form.querySelector(`[data-list="${type}"]`).append(entry);
}

function collect() {
  const fields = {};
  form.querySelectorAll('[data-k]').forEach((el) => (fields[el.dataset.k] = el.value.trim()));
  const lists = { exp: [], edu: [], cert: [], proj: [] };
  form.querySelectorAll('.entry').forEach((entry) => {
    const item = {};
    entry.querySelectorAll('[data-key]').forEach((el) => (item[el.dataset.key] = el.value.trim()));
    lists[entry.dataset.type].push(item);
  });
  return { fields, lists };
}

function node(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}

function block(title, items) {
  const filled = items.filter((i) => Object.values(i).some(Boolean));
  if (!filled.length) return null;
  const section = node('section');
  section.append(node('h2', '', title));
  filled.forEach((i) => {
    const row = node('div', 'item');
    const keys = Object.keys(i);
    row.append(node('b', '', [i[keys[0]], i[keys[1]]].filter(Boolean).join(' — ')));
    keys.slice(2).forEach((k) => i[k] && row.append(node('div', 'meta', i[k])));
    section.append(row);
  });
  return section;
}

function render() {
  const { fields: f, lists } = collect();
  sheet.replaceChildren();
  if (!Object.values(f).some(Boolean) && !Object.values(lists).some((l) => l.length)) {
    sheet.append(node('p', 'empty', 'Your resume preview appears here as you fill in the form.'));
    return;
  }
  sheet.append(node('h1', '', f.fullName || 'Your name'));
  sheet.append(node('div', 'meta', [f.email, f.phone, f.city].filter(Boolean).join(' | ')));
  if (f.summary) {
    const s = node('section');
    s.append(node('h2', '', 'Summary'), node('p', '', f.summary));
    sheet.append(s);
  }
  [block('Experience', lists.exp), block('Education', lists.edu)].forEach((b) => b && sheet.append(b));
  [['Skills', f.skills], ['Languages', f.langs]].forEach(([t, v]) => {
    if (!v) return;
    const s = node('section');
    s.append(node('h2', '', t), node('p', '', v));
    sheet.append(s);
  });
  [block('Courses and certificates', lists.cert), block('Projects', lists.proj)].forEach((b) => b && sheet.append(b));
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(collect()));
    toast('Resume saved in this browser.');
  } catch {
    toast('Could not save. Check your browser storage settings.');
  }
}

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (!data) return false;
    form.querySelectorAll('[data-k]').forEach((el) => (el.value = data.fields[el.dataset.k] || ''));
    Object.entries(data.lists).forEach(([type, items]) => items.forEach((i) => addEntry(type, i)));
    return true;
  } catch {
    return false;
  }
}

form.addEventListener('input', render);
form.addEventListener('submit', (e) => e.preventDefault());
form.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => { addEntry(b.dataset.add); render(); }));
document.getElementById('saveBtn').addEventListener('click', save);
document.getElementById('pdfBtn').addEventListener('click', () => {
  toast('Choose "Save as PDF" in the print window.');
  setTimeout(() => window.print(), 600);
});

if (!load()) { addEntry('exp'); addEntry('edu'); }
render();
