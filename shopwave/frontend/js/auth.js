// Auth state helpers
const auth = {
  get user() { try { return JSON.parse(localStorage.getItem('sw_user')); } catch { return null; } },
  get token() { return localStorage.getItem('sw_token'); },
  isLoggedIn() { return !!this.token && !!this.user; },
  save(token, user) { localStorage.setItem('sw_token', token); localStorage.setItem('sw_user', JSON.stringify(user)); },
  logout() { localStorage.removeItem('sw_token'); localStorage.removeItem('sw_user'); window.location.href = '/'; }
};

function updateNavAuth() {
  const link = document.getElementById('authNavLink');
  const mobileLink = document.getElementById('mobileAuthLink');
  if (!link) return;
  if (auth.isLoggedIn()) {
    const name = auth.user.name.split(' ')[0];
    link.textContent = name;
    link.href = '/pages/orders.html';
    if (mobileLink) { mobileLink.textContent = name; mobileLink.href = '/pages/orders.html'; }
  } else {
    link.textContent = 'Sign In';
    if (mobileLink) mobileLink.textContent = 'Sign In';
  }
}

function handleAuthNav(e) {
  if (!auth.isLoggedIn()) {
    e.preventDefault();
    openModal('authModal');
  }
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function closeAuthModal(e) { if (e.target.id === 'authModal') closeModal('authModal'); }

function switchTab(tab) {
  document.querySelectorAll('.modal-tab').forEach((t, i) => t.classList.toggle('active', (i === 0) === (tab === 'login')));
  document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
}

async function submitLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!email || !password) return showToast('Please fill all fields', 'error');
  const res = await api.post('/auth/login', { email, password });
  if (res.error || res.message) return showToast(res.message || res.error, 'error');
  auth.save(res.token, res.user);
  showToast(`Welcome back, ${res.user.name.split(' ')[0]}! 👋`);
  closeModal('authModal');
  updateNavAuth();
  setTimeout(() => window.location.reload(), 600);
}

async function submitRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  if (!name || !email || !password) return showToast('Please fill all fields', 'error');
  if (password.length < 6) return showToast('Password must be at least 6 characters', 'error');
  const res = await api.post('/auth/register', { name, email, password });
  if (res.error || res.message) return showToast(res.message || res.error, 'error');
  auth.save(res.token, res.user);
  showToast(`Welcome, ${res.user.name.split(' ')[0]}! 🎉`);
  closeModal('authModal');
  updateNavAuth();
  setTimeout(() => window.location.reload(), 600);
}

function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3000);
}

function toggleMobileMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
  document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 10);
});

// Keyboard shortcut: press Escape to close modals
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
});
