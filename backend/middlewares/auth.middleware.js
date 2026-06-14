const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const tokenFromHeader = authHeader && authHeader.split(' ')[1];
  const tokenFromCookie = req.cookies && req.cookies.token;
  const tokenFromQuery = req.query && req.query.token;
  const token = tokenFromHeader || tokenFromCookie || tokenFromQuery;
  if (!token) { console.warn('No token provided in header/cookie/query'); return res.status(401).json({ error: 'No token provided' }); }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    req.user = payload;
    next();
  } catch (err) {
    console.error('JWT verification failed:', err.message);
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const authorizeAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'No token provided' });
  if (req.user.rol !== 'admin') return res.status(403).json({ error: 'Admin role required' });
  next();
};

const authorizeAdminOrSelf = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'No token provided' });
  const userIdParam = req.params.userId || req.body.id || req.query.userId;
  if (req.user.rol === 'admin' || String(req.user.id) === String(userIdParam)) return next();
  return res.status(403).json({ error: 'Not authorized' });
};

module.exports = { authenticate, authorizeAdmin, authorizeAdminOrSelf };

