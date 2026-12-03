const router = require('express').Router();
const pool = require('../db');
const { requireRole } = require('../middleware/auth');
const { orderBy, num } = require('../utils/query');

router.use(requireRole('USER'));

const SORT = { name: 's.name', address: 's.address', rating: 'rating', myRating: 'my_rating' };

// All stores with overall rating and this user's rating. ?search= matches name or address
router.get('/', async (req, res, next) => {
  try {
    const params = [req.session.user.id];
    let where = '';
    if (req.query.search) {
      params.push(`%${String(req.query.search).replace(/[\\%_]/g, '\\$&')}%`);
      where = 'WHERE s.name ILIKE $2 OR s.address ILIKE $2';
    }
    const sql = `
      SELECT s.id, s.name, s.address,
        ROUND(AVG(r.rating)::numeric, 1) AS rating,
        (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = $1) AS my_rating
      FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
      ${where}
      GROUP BY s.id
      ORDER BY ${orderBy(req.query, SORT, 'name')}`;
    const { rows } = await pool.query(sql, params);
    res.json({ stores: rows.map((r) => ({ ...r, rating: num(r.rating), my_rating: num(r.my_rating) })) });
  } catch (err) { next(err); }
});

// Submit or modify rating (1-5)
router.put('/:id/rating', async (req, res, next) => {
  try {
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
    }
    const storeId = parseInt(req.params.id, 10);
    const store = Number.isInteger(storeId)
      ? await pool.query('SELECT 1 FROM stores WHERE id = $1', [storeId])
      : { rowCount: 0 };
    if (!store.rowCount) return res.status(404).json({ message: 'Store not found' });

    await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id)
       DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()`,
      [req.session.user.id, storeId, rating]
    );
    res.json({ message: 'Rating saved' });
  } catch (err) { next(err); }
});

module.exports = router;
