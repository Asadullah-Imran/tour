# TourCash — Group Tour Money Manager (MERN)

A mobile-first MERN stack app to manage group tour cash flow (10–11 people).

- **Public Viewer Mode**: Everyone can view the dashboard, expenses, contributions, and settlement balances without logging in.
- **Money Manager Mode**: Password-only unlock (`asdf4321` by default) to add/edit/delete members, cash contributions, and expenses.
- **Reusable Expense Items**: Pre-defined tour items (`Resort`, `Train`, `Food`, etc.) plus custom items that are automatically saved for future reuse.
- **End-of-Tour Settlement**: Shows who overpaid (to receive refund) and who owes money to balance the tour.

## Quick Start

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
# Edit .env: set MONGO_URI (or set USE_MEMORY_DB=true for instant local testing)
npm install
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` on your browser or mobile device.
