import jwt from 'jsonwebtoken';

const getJwtSecret = () => process.env.JWT_SECRET || 'tour-money-dev-secret';

export function signManagerToken() {
  return jwt.sign({ role: 'manager' }, getJwtSecret(), { expiresIn: '30d' });
}

export function requireManager(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Money Manager password required to edit.' });
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== 'manager') {
      return res.status(403).json({ error: 'Invalid manager permissions.' });
    }
    req.manager = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please unlock again.' });
  }
}
