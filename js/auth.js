// Validação do formulário. A autenticação real será feita pelo Supabase (ver submitAuth).
const form = document.getElementById('authForm');
const mode = document.body.dataset.page; // "login" | "signup"
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const rules = {
  name: (v) => (v.trim().length < 3 ? 'Enter your full name.' : ''),
  email: (v) => (EMAIL.test(v.trim()) ? '' : 'Enter a valid email address.'),
  password: (v) => {
    if (!v) return 'Enter your password.';
    if (mode === 'signup' && !(v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)))
      return 'Use at least 8 characters, with letters and numbers.';
    return '';
  },
  confirm: (v) => (v === form.elements.password.value ? '' : 'Passwords do not match.'),
};

function validateField(input) {
  const rule = rules[input.name];
  if (!rule) return true;
  const message = rule(input.value);
  input.setAttribute('aria-invalid', String(Boolean(message)));
  form.querySelector(`[data-err="${input.name}"]`).textContent = message;
  return !message;
}

// TODO (Supabase): login -> supabase.auth.signInWithPassword; cadastro -> supabase.auth.signUp
async function submitAuth() {
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;

  if (mode === 'signup') {
    const name = form.elements.name.value.trim();
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    return error
      ? { ok: false, reason: error.message }
      : { ok: true, session: data.session };
  }

  const { error } = await sb.auth.signInWithPassword({ email, password });
  return error ? { ok: false, reason: error.message } : { ok: true };
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const inputs = [...form.querySelectorAll('input.input')];
  const results = inputs.map(validateField);
  if (results.includes(false)) {
    inputs[results.indexOf(false)].focus();
    return;
  }
     const result = await submitAuth();
  if (!result.ok) {
    toast(result.reason);
    return;
  }
  if (mode === 'signup' && !result.session) {
    toast('Account created! Check your email to confirm it.');
    return;
  }
  window.location.href = 'dashboard.html';
});

form.addEventListener('focusout', (e) => {
  if (e.target.matches('input.input') && e.target.value) validateField(e.target);
});

document.getElementById('forgot')?.addEventListener('click', (e) => {
  e.preventDefault();
  toast('Password recovery is in development.');
});
