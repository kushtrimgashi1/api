const form = document.getElementById('loginForm');
const errorMessage = document.getElementById('loginError');
const submitButton = document.getElementById('submitButton');

form.addEventListener('submit', async event => {
  event.preventDefault();
  errorMessage.hidden = true;
  submitButton.disabled = true;

  try {
    const response = await fetch('/analytics/api/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        username: form.elements.username.value,
        password: form.elements.password.value
      })
    });
    const result = await response.json();
    if (!response.ok) {
      if (result.error === 'auth_not_configured') {
        throw new Error('Hyrja nuk është konfiguruar ende në Cloudflare.');
      }
      if (result.error === 'too_many_attempts') {
        throw new Error('U tejkalua numri i tentimeve. Provo përsëri pas 15 minutash.');
      }
      throw new Error('Përdoruesi ose fjalëkalimi nuk është i saktë.');
    }
    window.location.replace('/analytics/');
  } catch (error) {
    errorMessage.textContent = error.message || 'Nuk mund të lidhemi me panelin. Provo përsëri.';
    errorMessage.hidden = false;
    submitButton.disabled = false;
  }
});
