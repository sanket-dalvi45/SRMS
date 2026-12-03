const router = require('express').Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { clean, validate, ROLES } = require('../validators');
const { requireRole } = require('../middleware/auth');
const { orderBy, addLike, num } = require('../utils/query');

router.use(requireRole('ADMIN'));

// Dashboard numbers
router.get('/stats', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT (SELECT COUNT(*) FROM users)   AS users,
              (SELECT COUNT(*) FROM stores)  AS stores,
              (SELECT COUNT(*) FROM ratings) AS ratings`
    );
    res.json({ users: num(rows[0].users), stores: num(rows[0].stores), ratings: num(rows[0].ratings) });
  } catch (err) { next(err); }
});

// List users (filters: name, email, address, role)
const USER_SORT = { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role', rating: 'rating' };
router.get('/users', async (req, res, next) => {
  try {
    const { name, email, address, role } = req.query;
    const where = [];
    const params = [];
    addLike(where, params, 'u.name', name);
    addLike(where, params, 'u.email', email);
    addLike(where, params, 'u.address', address);
    if (ROLES.includes(role)) {
      params.push(role);
      where.push(`u.role = $${params.length}`);
    }
    const sql = `
      SELECT u.id, u.name, u.email, u.address, u.role,
        CASE WHEN u.role = 'OWNER' THEN (
          SELECT ROUND(AVG(r.rating)::numeric, 1)
          FROM ratings r JOIN stores s ON s.id = r.store_id
          WHERE s.owner_id = u.id
        ) END AS rating
      FROM users u
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY ${orderBy(req.query, USER_SORT, 'name')}`;
    const { rows } = await pool.query(sql, params);
    res.json({ users: rows.map((r) => ({ ...r, rating: num(r.rating) })) });
  } catch (err) { next(err); }
});

// Add a user (admin / normal user / store owner)
router.post('/users', async (req, res, next) => {
  try {
    const data = clean(req.body);
    const errors = validate(data, ['name', 'email', 'address', 'password']);
    if (!ROLES.includes(data.role)) errors.role = 'Choose a valid role';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });

    const exists = await pool.query('SELECT 1 FROM users WHERE email = $1', [data.email]);
    if (exists.rowCount) {
      return res.status(409).json({ message: 'Email already registered', errors: { email: 'Email already registered' } });
    }
    const hash = await bcrypt.hash(data.password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role`,
      [data.name, data.email, hash, data.address, data.role]
    );
    res.status(201).json({ user: rows[0] });
  } catch (err) { next(err); }
});

// List stores (filters: name, email, address)
const STORE_SORT = { name: 's.name', email: 's.email', address: 's.address', rating: 'rating' };
router.get('/stores', async (req, res, next) => {
  try {
    const { name, email, address } = req.query;
    const where = [];
    const params = [];
    addLike(where, params, 's.name', name);
    addLike(where, params, 's.email', email);
    addLike(where, params, 's.address', address);
    const sql = `
      SELECT s.id, s.name, s.email, s.address, ROUND(AVG(r.rating)::numeric, 1) AS rating
      FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      GROUP BY s.id
      ORDER BY ${orderBy(req.query, STORE_SORT, 'name')}`;
    const { rows } = await pool.query(sql, params);
    res.json({ stores: rows.map((r) => ({ ...r, rating: num(r.rating) })) });
  } catch (err) { next(err); }
});

// Add a store (optionally assign an owner by email)
router.post('/stores', async (req, res, next) => {
  try {
    const data = clean(req.body);
    const errors = validate(data, ['name', 'email', 'address']);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });

    const dup = await pool.query('SELECT 1 FROM stores WHERE email = $1', [data.email]);
    if (dup.rowCount) {
      return res.status(409).json({ message: 'Store email already exists', errors: { email: 'Store email already exists' } });
    }

    let ownerId = null;
    if (data.ownerEmail) {
      const owner = await pool.query(`SELECT id FROM users WHERE email = $1 AND role = 'OWNER'`, [data.ownerEmail]);
      if (!owner.rowCount) {
        return res.status(400).json({ message: 'Owner not found', errors: { ownerEmail: 'No store owner user with this email' } });
      }
      ownerId = owner.rows[0].id;
      const taken = await pool.query('SELECT 1 FROM stores WHERE owner_id = $1', [ownerId]);
      if (taken.rowCount) {
        return res.status(400).json({ message: 'Owner already has a store', errors: { ownerEmail: 'This owner already has a store' } });
      }
    }

    const { rows } = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address`,
      [data.name, data.email, data.address, ownerId]
    );
    res.status(201).json({ store: rows[0] });
  } catch (err) { next(err); }
});

module.exports = router;
