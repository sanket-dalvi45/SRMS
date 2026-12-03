// Safe ORDER BY: only whitelisted columns can be used.
function orderBy(query, allowed, fallback) {
  const col = allowed[query.sortBy] || allowed[fallback];
  const dir = String(query.order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `${col} ${dir} NULLS LAST`;
}

// Adds an ILIKE filter using a parameter
function addLike(where, params, column, value) {
  if (!value) return;
  params.push(`%${String(value).replace(/[\\%_]/g, '\\$&')}%`);
  where.push(`${column} ILIKE $${params.length}`);
}

const num = (v) => (v === null || v === undefined ? null : Number(v));

module.exports = { orderBy, addLike, num };
