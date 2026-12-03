const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

const rules = {
  name: (v) => (v.trim().length < 20 || v.trim().length > 60 ? 'Name must be between 20 and 60 characters' : ''),
  email: (v) => (EMAIL_RE.test(v.trim()) ? '' : 'Enter a valid email address'),
  address: (v) => (!v.trim() ? 'Address is required' : v.trim().length > 400 ? 'Address must be at most 400 characters' : ''),
  password: (v) =>
    PASSWORD_RE.test(v) ? '' : 'Password must be 8-16 characters with at least one uppercase letter and one special character',
};

// validate({name, email}, ['name','email']) -> { name: 'msg' }
export function validate(values, fields) {
  const errors = {};
  fields.forEach((f) => {
    const msg = rules[f](values[f] || '');
    if (msg) errors[f] = msg;
  });
  return errors;
}
