import { Router } from 'express';
import Expense from '../models/Expense.js';
import ExpenseItem from '../models/ExpenseItem.js';
import Member from '../models/Member.js';
import { requireManager } from '../middleware/auth.js';

const router = Router();

async function ensureExpenseItem(itemName) {
  const escaped = itemName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existing = await ExpenseItem.findOne({
    name: { $regex: new RegExp(`^${escaped}$`, 'i') },
  });
  if (existing) {
    existing.usageCount += 1;
    await existing.save();
    return existing.name;
  }
  const created = await ExpenseItem.create({
    name: itemName,
    isDefault: false,
    usageCount: 1,
  });
  return created.name;
}

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.item) {
      filter.item = req.query.item;
    }
    const expenses = await Expense.find(filter)
      .populate('splitAmong', 'name')
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json(expenses);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireManager, async (req, res, next) => {
  try {
    const rawItem = req.body?.item?.trim();
    const numAmount = Number(req.body?.amount);
    const note = typeof req.body?.note === 'string' ? req.body.note.trim() : '';
    const date = req.body?.date ? new Date(req.body.date) : new Date();
    let splitAmong = Array.isArray(req.body?.splitAmong) ? req.body.splitAmong : [];

    if (!rawItem) {
      return res.status(400).json({ error: 'Expense item is required.' });
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0.' });
    }

    if (splitAmong.length === 0) {
      const activeMembers = await Member.find({ isActive: true }).select('_id').lean();
      splitAmong = activeMembers.map((m) => m._id);
    }

    const canonicalItem = await ensureExpenseItem(rawItem);

    const created = await Expense.create({
      item: canonicalItem,
      amount: numAmount,
      note,
      date,
      splitAmong,
    });
    const populated = await created.populate('splitAmong', 'name');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireManager, async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body?.item === 'string') {
      const trimmed = req.body.item.trim();
      if (!trimmed) {
        return res.status(400).json({ error: 'Expense item cannot be empty.' });
      }
      updates.item = await ensureExpenseItem(trimmed);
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
    if (Array.isArray(req.body?.splitAmong)) {
      if (req.body.splitAmong.length === 0) {
        const activeMembers = await Member.find({ isActive: true }).select('_id').lean();
        updates.splitAmong = activeMembers.map((m) => m._id);
      } else {
        updates.splitAmong = req.body.splitAmong;
      }
    }

    const updated = await Expense.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('splitAmong', 'name');
    if (!updated) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireManager, async (req, res, next) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    res.json({ deleted: true, id: deleted._id });
  } catch (err) {
    next(err);
  }
});

export default router;
