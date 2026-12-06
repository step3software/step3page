export const example = {
  firstName: 'Taylor', lastName: 'Morgan', email: 'taylor@example.com',
  role: 'Operations coordinator', startDate: '2027-01-11', department: 'Client services'
};
const fields = [
  ['firstName', 'First name', 60], ['lastName', 'Last name', 60], ['email', 'Email', 120],
  ['role', 'Role', 80], ['startDate', 'Start date', 10], ['department', 'Department', 80]
];
export function prepareMapping(input) {
  const values = {}, errors = {};
  for (const [key, label, max] of fields) {
    values[key] = String(input[key] ?? '').trim();
    if (!values[key]) errors[key] = label + ' is required.';
    else if (values[key].length > max) errors[key] = 'Keep ' + label.toLowerCase() + ' under ' + (max + 1) + ' characters.';
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter an email address such as taylor@example.com.';
  if (values.startDate && (!/^\d{4}-\d{2}-\d{2}$/.test(values.startDate) ||
      Number.isNaN(Date.parse(values.startDate)) || new Date(values.startDate).toISOString().slice(0, 10) !== values.startDate))
    errors.startDate = 'Choose a valid start date.';
  return { values, errors, valid: !Object.keys(errors).length,
    rows: fields.map(([key, label]) => ({ key, label, value: values[key] })) };
}
