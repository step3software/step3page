const topic = document.getElementById('topic'), context = document.getElementById('context');
const initial = new URLSearchParams(location.search).get('topic');
if ([...topic.options].some(option => option.value === initial)) topic.value = initial;
document.getElementById('contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const body = context.value.trim();
  if (!body) { context.setCustomValidity('Add a short description of what you would like help with.'); context.reportValidity(); return; }
  context.setCustomValidity('');
  const address = document.querySelector('.contact-email').getAttribute('href');
  location.href = address + '?subject=' + encodeURIComponent('Step3Software: ' + topic.value) +
    '&body=' + encodeURIComponent(body);
  document.getElementById('feedback').textContent = 'Email draft requested. If your mail app did not open, use the email address on this page.';
});
context.addEventListener('input', () => context.setCustomValidity(''));
