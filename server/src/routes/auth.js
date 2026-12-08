import { Router } from 'express';
import { requireManager, signManagerToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', (req, res) => {
  const { password } = req.body || {};
  const expectedPassword = process.env.ADMIN_PASSWORD || 'asdf4321';

  if (!password || password !== expectedPassword) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  const token = signManagerToken();
  return res.json({ token, role: 'manager' });
});

router.get('/verify', requireManager, (req, res) => {
  return res.json({ valid: true, role: 'manager' });
});

export default router;
