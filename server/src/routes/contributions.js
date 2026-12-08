import { Router } from 'express';
import Contribution from '../models/Contribution.js';
import Member from '../models/Member.js';
import { requireManager } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.memberId) {
      filter.memberId = req.query.memberId;
    }
    const contributions = await Contribution.find(filter)
      .populate('memberId', 'name')
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json(contributions);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireManager, async (req, res, next) => {
  try {
    const { memberId, amount, note, date } = req.body || {};
    const numAmount = Number(amount);
    if (!memberId) {
      return res.status(400).json({ error: 'Member is required.' });
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0.' });
    }

    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    const created = await Contribution.create({
      memberId,
      amount: numAmount,
      note: typeof note === 'string' ? note.trim() : '',
      date: date ? new Date(date) : new Date(),
    });
    const populated = await created.populate('memberId', 'name');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireManager, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body?.memberId) {
      const member = await Member.findById(req.body.memberId);
      if (!member) {
        return res.status(404).json({ error: 'Member not found.' });
      }
      updates.memberId = req.body.memberId;
    }
    if (req.body?.amount !== undefined) {
      const numAmount = Number(req.body.amount);
      if (!Number.isFinite(numAmount) || numAmount <= 0) {
        return res.status(400).json({ error: 'Amount must be greater than 0.' });
      }
      updates.amount = numAmount;
    }
    if (typeof req.body?.note === 'string') {
      updates.note = req.body.note.trim();
    }
    if (req.body?.date) {
      updates.date = new Date(req.body.date);
    }

    const updated = await Contribution.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('memberId', 'name');
    if (!updated) {
      return res.status(404).json({ error: 'Contribution not found.' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireManager, async (req, res, next) => {
  try {
    const deleted = await Contribution.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Contribution not found.' });
    }
    res.json({ deleted: true, id: deleted._id });
  } catch (err) {
    next(err);
  }
});

export default router;
