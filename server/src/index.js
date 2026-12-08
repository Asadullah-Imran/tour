import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import ExpenseItem from './models/ExpenseItem.js';
import authRoutes from './routes/auth.js';
import memberRoutes from './routes/members.js';
import contributionRoutes from './routes/contributions.js';
import expenseRoutes from './routes/expenses.js';
import itemRoutes from './routes/items.js';
import summaryRoutes from './routes/summary.js';

const DEFAULT_ITEMS = [
  'Resort',
  'Train',
  'Food',
  'Bus / Transport',
  'Snacks & Tea',
  'Entry Tickets',
  'Boat',
  'Water & Misc',
];

export async function seedDefaultItems() {
  const count = await ExpenseItem.countDocuments();
  if (count === 0) {
    await ExpenseItem.insertMany(
      DEFAULT_ITEMS.map((name) => ({ name, isDefault: true, usageCount: 0 }))
    );
  }
}

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, service: 'tour-money-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/members', memberRoutes);
  app.use('/api/contributions', contributionRoutes);
  app.use('/api/expenses', expenseRoutes);
  app.use('/api/items', itemRoutes);
  app.use('/api/summary', summaryRoutes);

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
    });
  });

  return app;
}

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'test') {
  connectDB()
    .then(async () => {
      await seedDefaultItems();
      const app = createApp();
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
