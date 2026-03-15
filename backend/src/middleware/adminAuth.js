const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'satyams-ai-secret-key-2024';

const requireAdmin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    req.userId = decoded.userId || 'admin';
    req.isAdmin = true;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

module.exports = requireAdmin;
