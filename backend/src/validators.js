const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;
const ROLES = ['ADMIN', 'USER', 'OWNER'];

const checks = {
  name: (v) => (v.length < 20 || v.length > 60 ? 'Name must be between 20 and 60 characters' : null),
  email: (v) => (EMAIL_RE.test(v) ? null : 'Enter a valid email address'),
  address: (v) => (!v ? 'Address is required' : v.length > 400 ? 'Address must be at most 400 characters' : null),
  password: (v) =>
    PASSWORD_RE.test(v)
      ? null
      : 'Password must be 8-16 characters with at least one uppercase letter and one special character',
};

// Trim / normalise incoming body fields
function clean(body = {}) {
  return {
    name: String(body.name ?? '').trim(),
    email: String(body.email ?? '').trim().toLowerCase(),
    address: String(body.address ?? '').trim(),
    password: String(body.password ?? ''),
    role: body.role,
    ownerEmail: String(body.ownerEmail ?? '').trim().toLowerCase(),
  };
}

function validate(data, fields) {
  const errors = {};
  fields.forEach((f) => {
    const msg = checks[f](data[f]);
    if (msg) errors[f] = msg;
  });
  return errors;
}

module.exports = { clean, validate, checks, ROLES };
