import { Router } from 'express';
import Member from '../models/Member.js';
import Contribution from '../models/Contribution.js';
import Expense from '../models/Expense.js';
import { requireManager } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const members = await Member.find().sort({ createdAt: 1 }).lean();
    res.json(members);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireManager, async (req, res, next) => {
  try {
    const name = req.body?.name?.trim();
    const note = req.body?.note?.trim() || '';
    if (!name) {
      return res.status(400).json({ error: 'Member name is required.' });
    }
    const member = await Member.create({ name, note });
    res.status(201).json(member);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireManager, async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body?.name === 'string') {
      const trimmed = req.body.name.trim();
      if (!trimmed) {
        return res.status(400).json({ error: 'Member name cannot be empty.' });
      }
      updates.name = trimmed;
    }
    if (typeof req.body?.note === 'string') {
      updates.note = req.body.note.trim();
    }
    if (typeof req.body?.isActive === 'boolean') {
      updates.isActive = req.body.isActive;
    }

    const member = await Member.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!member) {
      return res.status(404).json({ error: 'Member not found.' });
    }
    res.json(member);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireManager, async (req, res, next) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);
    if (!member) {
      return res.status(404).json({ error: 'Member not found.' });
    }
    await Promise.all([
      Contribution.deleteMany({ memberId: member._id }),
      Expense.updateMany(
        { splitAmong: member._id },
        { $pull: { splitAmong: member._id } }
      ),
    ]);
    res.json({ deleted: true, id: member._id });
  } catch (err) {
    next(err);
  }
});

export default router;
