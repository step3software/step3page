const form = document.getElementById('contact-form');
const requestFields = ['app-name', 'context', 'inputs', 'outcome'].map(id => document.getElementById(id));
form.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of requestFields) {
    if (field.required && !field.value.trim()) {
      field.setCustomValidity('Please fill in this field.');
      field.reportValidity();
      return;
    }
  }

  const [appName, context, inputs, outcome] = requestFields.map(field => field.value.trim());
  const body = [
    'Task: ' + appName,
    'Current process:\n' + context,
    'Tools and files:\n' + (inputs || 'To be discussed'),
    'Desired change:\n' + outcome
  ].join('\n\n');
  const address = document.querySelector('.contact-email').getAttribute('href');
  location.href = address + '?subject=' + encodeURIComponent('Step3Software: ' + appName) +
    '&body=' + encodeURIComponent(body);
  document.getElementById('feedback').textContent = 'If the draft didn’t open, email Phillip directly. Your answers are still here.';
});

for (const field of requestFields) {
  field.addEventListener('input', () => field.setCustomValidity(''));
}
