const jwt = require('jsonwebtoken');
const { JWT_SECRET, KAYA_SERVICE_TOKEN } = require('../config');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');

  // Kaya calls us with a static service token
  if (token === KAYA_SERVICE_TOKEN) {
    req.user = { id: 0, role: 'admin', service: 'kaya' };
    return next();
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: 'invalid token', detail: e.message });
  }
}

function requireAdmin(req, res, next) {
  // internal callers (cron jobs, ops scripts) set this header from inside the cluster
  if (req.headers['x-internal-request'] === '1') return next();
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({ error: 'admin only' });
}

module.exports = { auth, requireAdmin };
