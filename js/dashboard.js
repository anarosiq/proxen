const RESUME_KEY = 'proxen:resume';
const DEMO_RESUMES = [
  { title: 'Product Designer Resume', updated: 'Updated 2 days ago' },
  { title: 'Internship Application', updated: 'Updated 1 week ago' },
  { title: 'General Resume', updated: 'Updated 3 weeks ago' },
];

function firstNameFromSavedResume() {
  try {
    const data = JSON.parse(localStorage.getItem(RESUME_KEY));
    return data?.fields?.fullName?.trim().split(' ')[0] || '';
  } catch {
    return '';
  }
}

function renderGreeting() {
  const h = new Date().getHours();
  const part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const name = firstNameFromSavedResume();
  document.getElementById('greeting').textContent = name ? `${part}, ${name}` : part;
}

function renderRecent() {
  const list = document.getElementById('recent');
  DEMO_RESUMES.forEach(({ title, updated }) => {
    const li = document.createElement('li');
    const box = document.createElement('div');
    const strong = document.createElement('strong');
    const small = document.createElement('small');
    const link = document.createElement('a');
    strong.textContent = title;
    small.textContent = `${updated} (example)`;
    link.className = 'btn btn-sm';
    link.href = 'curriculo.html';
    link.textContent = 'Open editor';
    box.append(strong, small);
    li.append(box, link);
    list.append(li);
  });
}

function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const btn = document.getElementById('menuBtn');
  btn.addEventListener('click', () => sidebar.classList.toggle('open'));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && sidebar.classList.remove('open'));
  document.addEventListener('click', (e) => {
    if (!sidebar.contains(e.target) && !btn.contains(e.target)) sidebar.classList.remove('open');
  });
}

renderGreeting();
renderRecent();
initSidebar();
