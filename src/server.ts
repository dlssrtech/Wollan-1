import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { migrateAndSeed, pool } from './db.js';

export const app = express();
const secret = process.env.JWT_SECRET || 'dev-secret';
let bootPromise: Promise<void> | undefined;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use((_req, _res, next) => { boot().then(() => next()).catch(next); });
const app = express();
const secret = process.env.JWT_SECRET || 'dev-secret';
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

type Role = 'admin' | 'driver' | 'merchant';
function tokenFor(user: { id: number; role: Role; email: string }) { return jwt.sign(user, secret, { expiresIn: '8h' }); }
function auth(roles: Role[]) { return (req: any, res: any, next: any) => { try { const token = String(req.headers.authorization || '').replace('Bearer ', ''); const user = jwt.verify(token, secret) as any; if (!roles.includes(user.role)) return res.status(403).json({ error: 'Forbidden' }); req.user = user; next(); } catch { res.status(401).json({ error: 'Unauthorized' }); } }; }
export function boot() { bootPromise ??= migrateAndSeed(); return bootPromise; }

app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'Wollan Clone' }));
app.post('/api/auth/login', async (req, res) => {
  const body = z.object({ email: z.string().email(), password: z.string(), role: z.enum(['admin','driver','merchant']) }).parse(req.body);
  const { rows } = await pool.query('SELECT * FROM users WHERE email=$1 AND role=$2', [body.email, body.role]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(body.password, user.password_hash))) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: tokenFor({ id: user.id, role: user.role, email: user.email }), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});
app.get('/api/admin/summary', auth(['admin']), async (_req, res) => {
  const [users, orders, payouts] = await Promise.all([pool.query('SELECT role, count(*)::int total FROM users GROUP BY role'), pool.query('SELECT status, count(*)::int total, coalesce(sum(amount),0)::float revenue FROM orders GROUP BY status'), pool.query('SELECT status, count(*)::int total, coalesce(sum(amount),0)::float amount FROM payouts GROUP BY status')]);
  res.json({ users: users.rows, orders: orders.rows, payouts: payouts.rows });
});
app.get('/api/admin/users', auth(['admin']), async (_req, res) => res.json((await pool.query('SELECT id,role,name,email,status,created_at FROM users ORDER BY id')).rows));
app.get('/api/orders', auth(['admin','driver','merchant']), async (req: any, res) => {
  const where = req.user.role === 'admin' ? '' : req.user.role === 'driver' ? 'WHERE o.driver_id=$1' : 'WHERE o.merchant_id=$1';
  const params = req.user.role === 'admin' ? [] : [req.user.id];
  res.json((await pool.query(`SELECT o.*, m.name merchant, d.name driver FROM orders o LEFT JOIN users m ON m.id=o.merchant_id LEFT JOIN users d ON d.id=o.driver_id ${where} ORDER BY o.id DESC`, params)).rows);
});
app.post('/api/merchant/orders', auth(['merchant']), async (req: any, res) => {
  const body = z.object({ customerName: z.string(), pickupAddress: z.string(), dropoffAddress: z.string(), amount: z.number().positive() }).parse(req.body);
  const { rows } = await pool.query('INSERT INTO orders(merchant_id, customer_name, pickup_address, dropoff_address, amount) VALUES($1,$2,$3,$4,$5) RETURNING *', [req.user.id, body.customerName, body.pickupAddress, body.dropoffAddress, body.amount]);
  res.status(201).json(rows[0]);
});
app.patch('/api/driver/orders/:id/status', auth(['driver']), async (req: any, res) => {
  const body = z.object({ status: z.enum(['accepted','picked_up','delivered','cancelled']) }).parse(req.body);
  const { rows } = await pool.query('UPDATE orders SET status=$1 WHERE id=$2 AND driver_id=$3 RETURNING *', [body.status, req.params.id, req.user.id]);
  res.json(rows[0] || null);
});

app.get(['/login','/driver-login','/merchant-login'], (_req, res) => res.sendFile(process.cwd() + '/public/index.html'));

if (process.env.VERCEL !== '1') {
  boot().then(() => app.listen(Number(process.env.PORT || 8080), () => console.log('API listening')));
}
migrateAndSeed().then(() => app.listen(Number(process.env.PORT || 8080), () => console.log('API listening')));
