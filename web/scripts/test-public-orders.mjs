// Test de la commande publique avec code promo (vitrine /showcase/<slug>).
//
// Verifie, sans session :
//   - qu'un code promo valide du salon est accepte et que la remise est
//     calculee par le serveur (prix relus en base, prix du navigateur ignores) ;
//   - que le compteur d'utilisations est incremente cote serveur, une fois par
//     commande, sans depasser la limite ;
//   - qu'un `update` public de la table promotions reste interdit (403) ;
//   - que l'ancien insert public (promos_applied: null) reste accepte ;
//   - qu'un numero de recu deja pris par un autre salon (cause du 500) ne bloque
//     plus la commande.
//
// ECRIT DANS LA BASE : a lancer UNIQUEMENT sur une base locale jetable, jamais
// sur la production. Le script refuse tout hote autre que localhost/127.0.0.1.
//   TEST_DATABASE_URL=mysql://root@127.0.0.1:3398/salon_test node scripts/test-public-orders.mjs
// (schema cree au prealable : npx prisma db push --schema prisma/schema.prisma)
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DB_URL = process.env.TEST_DATABASE_URL;
if (!DB_URL) {
  console.error('TEST_DATABASE_URL requis (base locale jetable).');
  process.exit(2);
}
const dbHost = new URL(DB_URL).hostname;
if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(dbHost)) {
  console.error(`Refus : ${dbHost} n'est pas une base locale. Ce test ecrit des donnees.`);
  process.exit(2);
}
process.env.DATABASE_URL = DB_URL;

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const PORT = 4131;
const BASE = `http://127.0.0.1:${PORT}`;
const { PrismaClient } = await import('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: DB_URL } } });

let failures = 0;
const check = (label, cond, extra = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${extra ? ` :: ${extra}` : ''}`);
  if (!cond) failures++;
};

async function call(pathname, body) {
  const res = await fetch(`${BASE}${pathname}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non JSON */ }
  return { status: res.status, json };
}

function startServer() {
  const child = spawn(process.execPath, [path.join(ROOT, 'server', 'index.js')], {
    cwd: ROOT,
    env: {
      ...process.env,
      ENV_FILE: path.join(ROOT, '.env.test-public-orders-absent'),
      DATABASE_URL: DB_URL,
      API_PORT: String(PORT),
      BETTER_AUTH_SECRET: 'test-secret-public-orders-0123456789abcdef',
      BETTER_AUTH_URL: BASE,
      NODE_ENV: 'test',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stderr.on('data', (d) => process.stderr.write(`[api] ${d}`));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('API non demarree')), 60000);
    child.stdout.on('data', (d) => {
      if (String(d).includes(`localhost:${PORT}`)) {
        clearTimeout(timer);
        resolve(child);
      }
    });
    child.on('exit', (code) => reject(new Error(`API arretee (${code})`)));
  });
}

const suffix = randomUUID().slice(0, 8);
const tenantA = randomUUID();
const tenantB = randomUUID();
const productId = randomUUID();
const serviceId = randomUUID();
const promoId = randomUUID();
const otherPromoId = randomUUID();
const CODE = `TEST${suffix}`.toUpperCase();
const OTHER_CODE = `AUTRE${suffix}`.toUpperCase();
const yesterday = new Date(Date.now() - 86400000);
const nextMonth = new Date(Date.now() + 30 * 86400000);

async function seed() {
  await prisma.tenant.create({ data: { id: tenantA, name: 'Salon test A', slug: `test-a-${suffix}`, isActive: true } });
  await prisma.tenant.create({ data: { id: tenantB, name: 'Salon test B', slug: `test-b-${suffix}`, isActive: true } });
  await prisma.product.create({ data: { id: productId, tenantId: tenantA, name: 'Shampoing test', sellingPrice: 5000, isActive: true } });
  await prisma.service.create({ data: { id: serviceId, tenantId: tenantA, name: 'Coupe test', price: 3000, duration: 30, isActive: true } });
  await prisma.promotion.create({
    data: {
      id: promoId, tenantId: tenantA, code: CODE, name: 'Promo test', type: 'percentage',
      value: 10, minPurchase: 0, maxUses: 2, usedCount: 0, startDate: yesterday, endDate: nextMonth, isActive: true,
    },
  });
  await prisma.promotion.create({
    data: {
      id: otherPromoId, tenantId: tenantB, code: OTHER_CODE, name: 'Promo autre salon', type: 'fixed',
      value: 1000, maxUses: 0, usedCount: 0, startDate: yesterday, endDate: nextMonth, isActive: true,
    },
  });
  // Numero de recu deja utilise par un AUTRE salon : la colonne est unique pour
  // toute la plateforme, la 3e commande du salon A tombera dessus.
  // Puis toute une plage (RCP-0005 a RCP-0008) : force le repli avec suffixe.
  for (const n of ['0003', '0005', '0006', '0007', '0008']) {
    await prisma.transaction.create({
      data: { tenantId: tenantB, amount: 1, receiptNumber: `RCP-${n}`, status: 'completed' },
    });
  }
}

async function cleanup() {
  await prisma.transaction.deleteMany({ where: { tenantId: { in: [tenantA, tenantB] } } });
  await prisma.promotion.deleteMany({ where: { id: { in: [promoId, otherPromoId] } } });
  await prisma.product.deleteMany({ where: { id: productId } });
  await prisma.service.deleteMany({ where: { id: serviceId } });
  await prisma.tenant.deleteMany({ where: { id: { in: [tenantA, tenantB] } } });
}

const usedCount = async () => (await prisma.promotion.findUnique({ where: { id: promoId } })).usedCount;
const order = (extra = {}) => ({
  tenant_id: tenantA,
  customer_name: 'Client test',
  customer_phone: '70000000',
  items: [
    // Prix volontairement faux : le serveur doit relire 5000 et 3000.
    { id: productId, source: 'products', quantity: 2, price: 1 },
    { id: serviceId, source: 'services', quantity: 1, price: 1 },
  ],
  ...extra,
});

let server;
try {
  await seed();
  server = await startServer();

  // 1. Verification du code (sans consommation).
  let r = await call('/api/public/promo/check', { tenant_id: tenantA, code: CODE.toLowerCase(), sub_total: 13000 });
  check('check : code valide accepte (casse ignoree)', r.status === 200 && r.json?.data?.discount_amount === 1300, JSON.stringify(r.json));
  check('check : compteur inchange', (await usedCount()) === 0);
  r = await call('/api/public/promo/check', { tenant_id: tenantA, code: OTHER_CODE, sub_total: 13000 });
  check('check : code d\'un autre salon refuse', r.status === 404 && r.json?.error === 'PROMO_INVALID', JSON.stringify(r.json));

  // 2. L'ancien chemin reste ferme : un visiteur ne modifie pas une promotion.
  r = await call('/api/data/query', { table: 'promotions', op: 'update', payload: { used_count: 99 }, filters: [{ col: 'id', op: 'eq', value: promoId }] });
  check('update public de promotions toujours 403', r.status === 403 && r.json?.error === 'PUBLIC_FORBIDDEN', JSON.stringify(r.json));

  // 3. Commande avec code promo.
  r = await call('/api/public/orders', order({ promo_code: CODE }));
  const first = r.json?.data;
  check('commande avec promo : 201', r.status === 201, JSON.stringify(r.json));
  check('prix relus en base (13000)', first?.amount === 13000, String(first?.amount));
  check('remise 10 % = 1300', first?.discount_amount === 1300 && first?.total_after_discount === 11700, JSON.stringify(first));
  check('compteur promo = 1', (await usedCount()) === 1);
  const tx = await prisma.transaction.findUnique({ where: { id: first?.id ?? '' }, include: { transactionLines: true } });
  check('transaction en base avec code et lignes', tx?.discountCode === CODE && tx?.transactionLines.length === 2 && tx?.status === 'pending');
  check('ligne service sans product_id (FK products)', tx?.transactionLines.some((l) => l.productId === null && l.totalPrice === 3000));

  // 4. Deuxieme commande : limite atteinte ensuite.
  r = await call('/api/public/orders', order({ promo_code: CODE }));
  check('2e commande avec promo : 201', r.status === 201, JSON.stringify(r.json));
  check('compteur promo = 2', (await usedCount()) === 2);
  const before = await prisma.transaction.count({ where: { tenantId: tenantA } });
  r = await call('/api/public/orders', order({ promo_code: CODE }));
  check('3e commande refusee (limite)', r.status === 409 && r.json?.error === 'PROMO_EXHAUSTED', JSON.stringify(r.json));
  check('aucune commande creee si le code est refuse', (await prisma.transaction.count({ where: { tenantId: tenantA } })) === before);
  check('compteur promo reste a 2', (await usedCount()) === 2);

  // 5. Sans promo + recu deja pris par un autre salon (RCP-0003).
  r = await call('/api/public/orders', order());
  check('commande sans promo : 201', r.status === 201, JSON.stringify(r.json));
  check('collision de recu contournee', r.json?.data?.receipt_number === 'RCP-0004', r.json?.data?.receipt_number);

  // 6. Ancien chemin d'insertion publique avec promos_applied: null => plus de 500.
  r = await call('/api/data/query', {
    table: 'transactions', op: 'insert',
    payload: { tenant_id: tenantA, amount: 100, receipt_number: `RCP-T${suffix}`, status: 'pending', promos_applied: null },
  });
  check('insert public avec promos_applied:null accepte', r.status === 200, `${r.status} ${JSON.stringify(r.json)}`);

  // 6b. Plusieurs numeros suivants deja pris par l'autre salon (5 a 8).
  r = await call('/api/public/orders', order());
  check('plage de recus prise : commande quand meme creee', r.status === 201 && /^RCP-0007-[0-9A-F]{6}$/.test(r.json?.data?.receipt_number ?? ''), r.json?.data?.receipt_number);

  // 7. Article d'un autre salon refuse.
  r = await call('/api/public/orders', { ...order(), tenant_id: tenantB });
  check('article d\'un autre salon refuse', r.status === 404 && r.json?.error === 'ITEM_NOT_FOUND', JSON.stringify(r.json));
} catch (error) {
  console.error(error);
  failures++;
} finally {
  server?.kill();
  await cleanup().catch((e) => console.error('nettoyage :', e.message));
  await prisma.$disconnect();
}

console.log(failures ? `\n${failures} echec(s)` : '\nTous les tests passent.');
process.exit(failures ? 1 : 0);
