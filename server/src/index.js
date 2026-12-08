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

let initPromise = null;

export async function seedDefaultItems() {
  const count = await ExpenseItem.countDocuments();
  if (count === 0) {
    await ExpenseItem.insertMany(
      DEFAULT_ITEMS.map((name) => ({ name, isDefault: true, usageCount: 0 }))
    );
  }
}

export async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await seedDefaultItems();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export function createApp() {
  const app = express();
  const allowedOrigins = new Set(
    [
      'https://sree-tour.vercel.app',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      process.env.CLIENT_URL,
    ].filter(Boolean)
  );

  const corsOptions = {
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.has(origin) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));
  app.use(express.json());

  app.get('/', (req, res) => {
    res.json({ ok: true, service: 'tour-money-api' });
  });

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, service: 'tour-money-api' });
  });

  app.use('/api', async (req, res, next) => {
    if (req.path === '/health' || req.path.startsWith('/auth')) return next();
    try {
      await ensureInitialized();
      next();
    } catch (err) {
      next(err);
    }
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

const app = createApp();
export default app;

const PORT = process.env.PORT || 5001;

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  ensureInitialized()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
