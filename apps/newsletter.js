'use strict';
// A public Mailchimp hosted form URL can replace the local preview.
const hostedSignup = '';
const byId = id => document.getElementById(id);
if (hostedSignup && new URL(hostedSignup).protocol === 'https:') {
  const link = document.createElement('a');
  link.href = hostedSignup;
  link.textContent = 'Sign up';
  byId('preview').replaceChildren(byId('example').querySelector('h1'), link);
} else {
  const form = byId('example');
  const result = byId('previewResult');
  form.querySelector('button').disabled = false;
  for (const input of form.querySelectorAll('input')) {
    input.oninput = () => input.setCustomValidity('');
  }
  form.onsubmit = event => {
    event.preventDefault();
    for (const id of ['first','last']) {
      const field = byId(id);
      if (!field.value.trim()) {
        field.setCustomValidity('Enter a sample name.');
        field.reportValidity();
        return;
      }
    }
    byId('greeting').textContent = 'Welcome, ' + byId('first').value.trim() + '!';
    form.reset();
    form.hidden = true;
    result.hidden = false;
    byId('greeting').focus();
  };
  byId('retry').onclick = () => {
    result.hidden = true;
    form.hidden = false;
    byId('first').focus();
  };
}
