import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function migrateAndSeed() {
  await pool.query(`CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, role TEXT NOT NULL CHECK (role IN ('admin','driver','merchant')), name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active', created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS orders (id SERIAL PRIMARY KEY, merchant_id INT REFERENCES users(id), driver_id INT REFERENCES users(id), customer_name TEXT NOT NULL, pickup_address TEXT NOT NULL, dropoff_address TEXT NOT NULL, amount NUMERIC(10,2) NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS payouts (id SERIAL PRIMARY KEY, user_id INT REFERENCES users(id), amount NUMERIC(10,2) NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  const seeds = [
    ['admin','Admin','admin@wolan.com'], ['driver','Demo Driver','driver@wolan.test'], ['merchant','Demo Merchant','merchant@wolan.test']
  ];
  const hash = await bcrypt.hash('12345678', 10);
  for (const [role, name, email] of seeds) await pool.query(`INSERT INTO users(role,name,email,password_hash) VALUES($1,$2,$3,$4) ON CONFLICT(email) DO NOTHING`, [role, name, email, hash]);
  await pool.query(`INSERT INTO orders(merchant_id, driver_id, customer_name, pickup_address, dropoff_address, amount, status)
    SELECT m.id, d.id, 'Jane Customer', 'Merchant Store', '42 Customer St', 24.99, 'assigned' FROM users m, users d WHERE m.email='merchant@wolan.test' AND d.email='driver@wolan.test' AND NOT EXISTS (SELECT 1 FROM orders)`);
}
