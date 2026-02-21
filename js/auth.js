/* ══════════════════════════════════════════════
   ClauseIQ — auth.js
   Authentication Logic
══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   AUTH
═══════════════════════════════════════════ */
function authTab(tab) {
  document.getElementById('tab-login').classList.toggle('active', tab==='login');
  document.getElementById('tab-register').classList.toggle('active', tab==='register');
  document.getElementById('login-form').style.display    = tab==='login' ? 'block' : 'none';
  document.getElementById('register-form').style.display = tab==='register' ? 'block' : 'none';
  document.getElementById('auth-success').style.display  = 'none';
}

function togglePw(id, btn) {
  const inp = document.getElementById(id);
  if (!inp) return;
  inp.type = inp.type==='password'?'text':'password';
  btn.textContent = inp.type==='password'?'👁':'🙈';
}

function handleLogin() {
  const btn = document.getElementById('li-btn');
  const oldText = btn ? btn.textContent : '';
  if (btn) { btn.textContent = 'Signing in…'; btn.disabled = true; }
  setTimeout(() => {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'none';
    const s = document.getElementById('auth-success');
    s.style.display = 'flex';
    document.getElementById('auth-success-title').textContent = 'Welcome back, Sarah.';
    document.getElementById('auth-success-msg').textContent = 'Taking you to your workspace…';
    setTimeout(() => go('upload'), 1400);
  }, 1600);
}

function handleRegister() {
  const cb = document.getElementById('terms-cb');
  if (!cb.checked) { showToast('Please accept the terms first','error'); return; }
  setTimeout(() => {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'none';
    const s = document.getElementById('auth-success');
    s.style.display = 'flex';
    document.getElementById('auth-success-title').textContent = 'Account created!';
    document.getElementById('auth-success-msg').textContent = 'Setting up your compliance workspace…';
    setTimeout(() => go('upload'), 1500);
  }, 1800);
}
