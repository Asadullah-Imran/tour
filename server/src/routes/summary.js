import { Router } from 'express';
import Member from '../models/Member.js';
import Contribution from '../models/Contribution.js';
import Expense from '../models/Expense.js';

const router = Router();

const round2 = (num) => Math.round((num + Number.EPSILON) * 100) / 100;

router.get('/', async (req, res, next) => {
  try {
    const [members, contributions, expenses] = await Promise.all([
      Member.find().sort({ createdAt: 1 }).lean(),
      Contribution.find().populate('memberId', 'name').sort({ date: -1, createdAt: -1 }).lean(),
      Expense.find().sort({ date: -1, createdAt: -1 }).lean(),
    ]);

    const memberMap = new Map();
    for (const m of members) {
      memberMap.set(String(m._id), {
        _id: m._id,
        name: m.name,
        note: m.note,
        isActive: m.isActive,
        contributed: 0,
        share: 0,
        netBalance: 0,
      });
    }

    let totalCollected = 0;
    for (const c of contributions) {
      totalCollected += c.amount;
      const mId = String(c.memberId?._id || c.memberId);
      const entry = memberMap.get(mId);
      if (entry) {
        entry.contributed += c.amount;
      }
    }

    const activeIds = members.filter((m) => m.isActive).map((m) => String(m._id));
    const categoryMap = new Map();
    let totalSpent = 0;

    for (const exp of expenses) {
      totalSpent += exp.amount;

      const cat = categoryMap.get(exp.item) || { item: exp.item, total: 0, count: 0 };
      cat.total += exp.amount;
      cat.count += 1;
      categoryMap.set(exp.item, cat);

      const rawParticipants =
        exp.splitAmong && exp.splitAmong.length > 0
          ? exp.splitAmong.map((id) => String(id))
          : activeIds;
      const validParticipants = rawParticipants.filter((id) => memberMap.has(id));

      if (validParticipants.length > 0) {
        const perHead = exp.amount / validParticipants.length;
        for (const pid of validParticipants) {
          memberMap.get(pid).share += perHead;
        }
      }
    }

    const memberBalances = Array.from(memberMap.values()).map((m) => {
      const contributed = round2(m.contributed);
      const share = round2(m.share);
      return {
        ...m,
        contributed,
        share,
        netBalance: round2(contributed - share),
      };
    });

    const categoryBreakdown = Array.from(categoryMap.values())
      .map((c) => ({ ...c, total: round2(c.total) }))
      .sort((a, b) => b.total - a.total);

    const totalOverpaid = round2(
      memberBalances
        .filter((m) => m.netBalance > 0)
        .reduce((acc, m) => acc + m.netBalance, 0)
    );
    const totalDue = round2(
      memberBalances
        .filter((m) => m.netBalance < 0)
        .reduce((acc, m) => acc + Math.abs(m.netBalance), 0)
    );

    const recentActivity = [
      ...contributions.slice(0, 8).map((c) => ({
        _id: c._id,
        type: 'contribution',
        title: c.memberId?.name || 'Member',
        amount: c.amount,
        note: c.note,
        date: c.date,
      })),
      ...expenses.slice(0, 8).map((e) => ({
        _id: e._id,
        type: 'expense',
        title: e.item,
        amount: e.amount,
        note: e.note,
        date: e.date,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    res.json({
      totalCollected: round2(totalCollected),
      totalSpent: round2(totalSpent),
      cashLeft: round2(totalCollected - totalSpent),
      memberCount: members.length,
      expenseCount: expenses.length,
      contributionCount: contributions.length,
      categoryBreakdown,
      memberBalances,
      settlementStats: {
        totalOverpaid,
        totalDue,
        cashLeft: round2(totalCollected - totalSpent),
      },
      recentActivity,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
