const loginForm = document.querySelector('#loginForm');
const errorBox = document.querySelector('#loginError');
const passwordInput = loginForm.querySelector('#loginPassword');
const passwordToggle = loginForm.querySelector('[data-toggle-password]');
const submitButton = document.querySelector('#loginSubmitBtn');
const submitLabel = submitButton.querySelector('.login-button-label');

function redirectForRole(role) {
  window.location.assign(role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
}

passwordToggle.addEventListener('click', () => {
  const isVisible = passwordInput.type === 'text';
  passwordInput.type = isVisible ? 'password' : 'text';
  passwordToggle.textContent = isVisible ? 'Tampilkan' : 'Sembunyikan';
  passwordToggle.setAttribute('aria-pressed', String(!isVisible));
});

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  errorBox.textContent = '';
  const formData = new FormData(loginForm);
  submitButton.disabled = true;
  submitButton.setAttribute('aria-busy', 'true');
  submitLabel.textContent = 'Memeriksa akun…';

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: formData.get('username'),
        password: formData.get('password'),
        role: loginForm.dataset.role,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || result.error || 'Login gagal.');
    if (!result.user) throw new Error('Server tidak mengembalikan sesi login yang valid.');
    redirectForRole(result.user.role);
  } catch (error) {
    errorBox.textContent = error instanceof TypeError
      ? 'Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.'
      : error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.removeAttribute('aria-busy');
    submitLabel.textContent = loginForm.dataset.role === 'admin'
      ? 'Masuk sebagai Admin'
      : 'Masuk sebagai User';
  }
});
