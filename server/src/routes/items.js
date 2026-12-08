import { Router } from 'express';
import ExpenseItem from '../models/ExpenseItem.js';
import { requireManager } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const items = await ExpenseItem.find()
      .sort({ usageCount: -1, isDefault: -1, name: 1 })
      .lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireManager, async (req, res, next) => {
  try {
    const name = req.body?.name?.trim();
    if (!name) {
      return res.status(400).json({ error: 'Item name is required.' });
    }
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existing = await ExpenseItem.findOne({
      name: { $regex: new RegExp(`^${escaped}$`, 'i') },
    });
    if (existing) {
      return res.json(existing);
    }
    const item = await ExpenseItem.create({ name, isDefault: false, usageCount: 0 });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

export default router;
