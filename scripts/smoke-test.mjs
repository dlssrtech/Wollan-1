import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(p, 'utf8');
const required = ['admin@wolan.com', 'driver@wolan.test', 'merchant@wolan.test', '/api/auth/login', '/api/admin/summary', '/api/merchant/orders'];
const haystack = read('README.md') + read('src/server.ts') + read('public/app.js');
for (const item of required) {
  if (!haystack.includes(item)) throw new Error(`Missing ${item}`);
}
console.log('Smoke checks passed');
