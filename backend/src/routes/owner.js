const router = require('express').Router();
const pool = require('../db');
const { requireRole } = require('../middleware/auth');
const { orderBy, num } = require('../utils/query');

router.use(requireRole('OWNER'));

const SORT = { name: 'u.name', email: 'u.email', rating: 'r.rating', date: 'r.updated_at' };

// Store average rating + users who rated it
router.get('/dashboard', async (req, res, next) => {
  try {
    const storeRes = await pool.query(
      'SELECT id, name, email, address FROM stores WHERE owner_id = $1',
      [req.session.user.id]
    );
    const store = storeRes.rows[0];
    if (!store) return res.json({ store: null, average: null, total: 0, ratings: [] });

    const avg = await pool.query(
      'SELECT ROUND(AVG(rating)::numeric, 1) AS average, COUNT(*) AS total FROM ratings WHERE store_id = $1',
      [store.id]
    );
    const raters = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at AS date
       FROM ratings r JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY ${orderBy(req.query, SORT, 'date')}`,
      [store.id]
    );
    res.json({
      store,
      average: num(avg.rows[0].average),
      total: num(avg.rows[0].total),
      ratings: raters.rows,
    });
  } catch (err) { next(err); }
});

module.exports = router;
