const router = require('express').Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { clean, validate, checks } = require('../validators');
const { requireAuth } = require('../middleware/auth');

// Normal user sign up
router.post('/signup', async (req, res, next) => {
  try {
    const data = clean(req.body);
    const errors = validate(data, ['name', 'email', 'address', 'password']);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });

    const exists = await pool.query('SELECT 1 FROM users WHERE email = $1', [data.email]);
    if (exists.rowCount) {
      return res.status(409).json({ message: 'Email already registered', errors: { email: 'Email already registered' } });
    }
    const hash = await bcrypt.hash(data.password, 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role) VALUES ($1, $2, $3, $4, 'USER')`,
      [data.name, data.email, hash, data.address]
    );
    res.status(201).json({ message: 'Registered successfully' });
  } catch (err) { next(err); }
});

// One login for every role
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email ?? '').trim().toLowerCase();
    const password = String(req.body.password ?? '');
    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash, role FROM users WHERE email = $1',
      [email]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
      req.session.save((err2) => {
        if (err2) return next(err2);
        res.json({ user: req.session.user });
      });
    });
  } catch (err) { next(err); }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

// Who is logged in (null when nobody)
router.get('/me', (req, res) => {
  res.json({ user: req.session.user || null });
});

// Update password (all roles)
router.put('/password', requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword ?? '');
    const newPassword = String(req.body.newPassword ?? '');
    const msg = checks.password(newPassword);
    if (msg) return res.status(400).json({ message: 'Validation failed', errors: { newPassword: msg } });

    const { rows } = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.session.user.id]);
    if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
      return res.status(400).json({ message: 'Current password is incorrect', errors: { currentPassword: 'Current password is incorrect' } });
    }
    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.session.user.id]);
    res.json({ message: 'Password updated' });
  } catch (err) { next(err); }
});

module.exports = router;
