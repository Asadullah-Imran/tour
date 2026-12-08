import assert from 'node:assert/strict';
import http from 'node:http';
import { connectDB, disconnectDB } from './src/config/db.js';
import { createApp, seedDefaultItems } from './src/index.js';

process.env.NODE_ENV = 'test';
process.env.USE_MEMORY_DB = 'true';
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'asdf4321';

await connectDB();
await seedDefaultItems();
const app = createApp();
const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}/api`;

async function req(path, opts = {}) {
  const res = await fetch(`${base}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const data = await res.json();
  return { status: res.status, data };
}

try {
  // 1. Public read works without auth
  const health = await req('/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const itemsRes = await req('/items');
  assert.equal(itemsRes.status, 200);
  assert.ok(itemsRes.data.some((i) => i.name === 'Resort'));
  assert.ok(itemsRes.data.some((i) => i.name === 'Train'));
  assert.ok(itemsRes.data.some((i) => i.name === 'Food'));

  // 2. Unauthenticated write rejected
  const unauth = await req('/members', {
    method: 'POST',
    body: JSON.stringify({ name: 'Rahim' }),
  });
  assert.equal(unauth.status, 401);

  // 3. Wrong password rejected
  const badLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password: 'wrong' }),
  });
  assert.equal(badLogin.status, 401);

  // 4. Correct password returns token
  const login = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password: 'asdf4321' }),
  });
  assert.equal(login.status, 200);
  assert.ok(login.data.token);
  const authHeader = { Authorization: `Bearer ${login.data.token}` };

  // 5. Add 10 members
  const names = [
    'Rahim', 'Karim', 'Sadia', 'Nabil', 'Tania',
    'Fahim', 'Rafi', 'Mim', 'Shakib', 'Nusrat',
  ];
  const members = [];
  for (const name of names) {
    const m = await req('/members', {
      method: 'POST',
      headers: authHeader,
      body: JSON.stringify({ name }),
    });
    assert.equal(m.status, 201);
    members.push(m.data);
  }

  // 6. Contributions: first 9 give 2000 each, 10th gives 3000 (overpaid by 1000 if 2000/head)
  for (let i = 0; i < 9; i++) {
    const c = await req('/contributions', {
      method: 'POST',
      headers: authHeader,
      body: JSON.stringify({ memberId: members[i]._id, amount: 2000, note: 'Initial' }),
    });
    assert.equal(c.status, 201);
  }
  await req('/contributions', {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ memberId: members[9]._id, amount: 3000, note: 'Extra deposit' }),
  });

  // 7. Expenses: Resort 10000, Food 5000, custom item "Camping Gear" 5000 (total 20000 -> 2000/head)
  await req('/expenses', {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ item: 'Resort', amount: 10000, note: '2 nights' }),
  });
  await req('/expenses', {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ item: 'Food', amount: 5000 }),
  });
  await req('/expenses', {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ item: 'Camping Gear', amount: 5000 }),
  });

  // Verify custom item was saved for reuse
  const updatedItems = await req('/items');
  assert.ok(updatedItems.data.some((i) => i.name === 'Camping Gear'));

  // 8. Verify summary math
  const summary = await req('/summary');
  assert.equal(summary.status, 200);
  assert.equal(summary.data.totalCollected, 21000);
  assert.equal(summary.data.totalSpent, 20000);
  assert.equal(summary.data.cashLeft, 1000);
  assert.equal(summary.data.memberCount, 10);

  const nusrat = summary.data.memberBalances.find((m) => m.name === 'Nusrat');
  assert.equal(nusrat.contributed, 3000);
  assert.equal(nusrat.share, 2000);
  assert.equal(nusrat.netBalance, 1000);

  console.log('ALL_API_TESTS_PASSED');
} finally {
  server.close();
  await disconnectDB();
}
