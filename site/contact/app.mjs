const form = document.getElementById('contact-form');
const topic = document.getElementById('topic');
const appType = document.getElementById('app-type');
const requestFields = ['app-name', 'context', 'inputs', 'outcome'].map(id => document.getElementById(id));
const parameters = new URLSearchParams(location.search);

// Product and existing demo links can only select options supplied by this page.
const initialTopic = parameters.get('topic');
const initialApp = parameters.get('app') ?? initialTopic;
if ([...topic.options].some(option => option.value === initialTopic)) topic.value = initialTopic;
if ([...appType.options].some(option => option.value === initialApp)) appType.value = initialApp;
form.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of requestFields) {
    if (field.required && !field.value.trim()) {
      field.setCustomValidity('Add a short description for this part of your app request.');
      field.reportValidity();
      return;
    }
  }

  const [appName, context, inputs, outcome] = requestFields.map(field => field.value.trim());
  const body = [
    'App level: ' + topic.value,
    'App type: ' + appType.value,
    'App name: ' + appName,
    'Job to be done:\n' + context,
    'Inputs:\n' + (inputs || 'To be discussed'),
    'Required result and rules:\n' + outcome
  ].join('\n\n');
  const address = document.querySelector('.contact-email').getAttribute('href');
  location.href = address + '?subject=' + encodeURIComponent('Step3Software: ' + topic.value + ' — ' + appName) +
    '&body=' + encodeURIComponent(body);
  document.getElementById('feedback').textContent = 'Email draft requested. If your mail app did not open, use the email address on this page. Your requirements remain in the form.';
});

for (const field of requestFields) {
  field.addEventListener('input', () => field.setCustomValidity(''));
}
