function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Please log in' });
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) return res.status(401).json({ message: 'Please log in' });
    if (!roles.includes(req.session.user.role)) return res.status(403).json({ message: 'Not allowed' });
    next();
  };
}

module.exports = { requireAuth, requireRole };
