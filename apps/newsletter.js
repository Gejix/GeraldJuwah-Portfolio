'use strict';
// Optional public Mailchimp hosted signup URL. Never place a private key here.
const hostedSignup = '';
const byId = id => document.getElementById(id);
const copy = byId('copy');
copy.hidden = false;
copy.onclick = async () => {
  const field = byId('feedURL');
  try {
    await navigator.clipboard.writeText(field.value);
    byId('copied').textContent = 'Feed address copied.';
  } catch {
    field.focus();
    field.select();
    byId('copied').textContent = 'Address selected. Use your copy command.';
  }
};
if (hostedSignup && new URL(hostedSignup).protocol === 'https:') {
  const link = document.createElement('a');
  link.href = hostedSignup;
  link.className = 'primary button';
  link.textContent = 'Subscribe by email ↗';
  byId('preview').replaceChildren(link);
} else {
  const form = byId('example');
  const result = byId('previewResult');
  form.hidden = false;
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
    result.hidden = false;
    form.reset();
    form.hidden = true;
    byId('greeting').focus();
  };
  byId('retry').onclick = () => {
    result.hidden = true;
    form.hidden = false;
    byId('first').focus();
  };
}
