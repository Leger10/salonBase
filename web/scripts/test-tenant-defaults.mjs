// Test du catalogue de depart d'un salon (ex-trigger Supabase
// `create_default_categories_and_services`).
//
// Verifie :
//   - qu'un salon cree via /api/data/query (insert tenants) recoit les
//     categories et services par defaut, relies a leur categorie ;
//   - que l'import manuel (addDefaultCatalog) n'ajoute que ce qui manque, sans
//     doublon ni modification des services deja personnalises ;
//   - qu'un second import ne cree rien ;
//   - que les tables de modeles, si elles sont remplies, priment sur le
//     catalogue integre.
//
// ECRIT DANS LA BASE : a lancer UNIQUEMENT sur une base locale jetable.
//   TEST_DATABASE_URL=mysql://root@127.0.0.1:3318/salon_test node scripts/test-tenant-defaults.mjs
// (schema cree au prealable : npx prisma db push --skip-generate --schema prisma/schema.prisma)
import { randomUUID } from 'node:crypto';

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
// Secret factice : la base est locale et jetable, aucune session reelle.
process.env.BETTER_AUTH_SECRET ||= 'test-'.padEnd(40, 'x');

const { prisma } = await import('../server/prisma.js');
const { runQuery } = await import('../server/data.js');
const { addDefaultCatalog, DEFAULT_CATEGORIES, DEFAULT_SERVICES } = await import('../server/tenant-defaults.js');

let failures = 0;
const check = (label, cond, extra = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${extra ? ` :: ${extra}` : ''}`);
  if (!cond) failures++;
};

const superAdmin = { role: 'super_admin', level: 4, tenantId: null, user: { id: randomUUID() }, profile: {} };
const created = [];

try {
  // 1. Creation d'un salon par le super admin (meme chemin que l'interface).
  const slug = `test-defauts-${randomUUID().slice(0, 8)}`;
  const res = await runQuery(superAdmin, {
    table: 'tenants',
    op: 'insert',
    payload: { name: 'Salon Test Defauts', email: 'test@example.test', slug, subscription_status: 'active' },
    select: '*',
  });
  const tenantId = res.data?.[0]?.id;
  created.push(tenantId);
  check('salon cree', Boolean(tenantId));

  const cats = await prisma.category.findMany({ where: { tenantId } });
  const svcs = await prisma.service.findMany({ where: { tenantId } });
  check('categories par defaut creees', cats.length === DEFAULT_CATEGORIES.length, `${cats.length}`);
  check('services par defaut crees', svcs.length === DEFAULT_SERVICES.length, `${svcs.length}`);
  check('chaque service est relie a une categorie du salon',
    svcs.every((s) => s.categoryId && cats.some((c) => c.id === s.categoryId)));
  check('services actifs avec prix et duree', svcs.every((s) => s.isActive && Number(s.price) > 0 && s.duration > 0));

  // 2. Lecture par l'admin du salon (page Services) : il voit le catalogue.
  const adminCtx = { role: 'admin', level: 3, tenantId, user: { id: randomUUID() }, profile: { tenantId } };
  const read = await runQuery(adminCtx, { table: 'services', op: 'select', select: '*', filters: [{ op: 'eq', col: 'tenant_id', value: tenantId }] });
  check('admin voit ses services par defaut', read.data?.length === DEFAULT_SERVICES.length, `${read.data?.length}`);

  // 3. Salon deja personnalise : l'import n'ajoute que le manquant.
  const t2 = await prisma.tenant.create({ data: { name: 'Salon Perso', slug: `perso-${randomUUID().slice(0, 8)}` } });
  created.push(t2.id);
  const custom = await prisma.category.create({ data: { tenantId: t2.id, name: 'coiffure', type: 'service' } });
  await prisma.service.create({
    data: { tenantId: t2.id, name: 'Manucure', duration: 30, price: 50000, promoPrice: 2000, categoryId: custom.id },
  });
  const added = await addDefaultCatalog(t2.id);
  const cats2 = await prisma.category.findMany({ where: { tenantId: t2.id } });
  const svcs2 = await prisma.service.findMany({ where: { tenantId: t2.id } });
  check('categorie existante reconnue (casse/accents)', added.categories === DEFAULT_CATEGORIES.length - 1, `${added.categories}`);
  check('service existant non duplique', added.services === DEFAULT_SERVICES.length - 1, `${added.services}`);
  const manucure = svcs2.filter((s) => s.name === 'Manucure');
  check('service personnalise intact', manucure.length === 1 && Number(manucure[0].price) === 50000 && Number(manucure[0].promoPrice) === 2000);
  check('nouveaux services de coiffure rattaches a la categorie existante',
    svcs2.filter((s) => s.category === 'Coiffure').every((s) => s.categoryId === custom.id));
  check('total coherent', cats2.length === DEFAULT_CATEGORIES.length && svcs2.length === DEFAULT_SERVICES.length);

  const again = await addDefaultCatalog(t2.id);
  check('second import : rien de cree', again.categories === 0 && again.services === 0);

  // 4. Tables de modeles remplies : elles priment.
  const ct = await prisma.categoryTemplate.create({ data: { name: `Barbier ${randomUUID().slice(0, 4)}`, type: 'service' } });
  const st = await prisma.serviceTemplate.create({ data: { name: `Taille de barbe ${randomUUID().slice(0, 4)}`, categoryName: ct.name, price: 3000, duration: 20 } });
  const t3 = await prisma.tenant.create({ data: { name: 'Salon Modeles', slug: `modeles-${randomUUID().slice(0, 8)}` } });
  created.push(t3.id);
  const fromTemplates = await addDefaultCatalog(t3.id);
  const svcs3 = await prisma.service.findMany({ where: { tenantId: t3.id } });
  check('modeles en base utilises', fromTemplates.services === 1 && svcs3[0]?.name === st.name && Number(svcs3[0]?.price) === 3000);
  await prisma.serviceTemplate.delete({ where: { id: st.id } });
  await prisma.categoryTemplate.delete({ where: { id: ct.id } });
} catch (error) {
  failures++;
  console.error('FAIL  exception', error);
} finally {
  for (const id of created.filter(Boolean)) {
    await prisma.service.deleteMany({ where: { tenantId: id } });
    await prisma.category.deleteMany({ where: { tenantId: id } });
    await prisma.tenant.delete({ where: { id } }).catch(() => {});
  }
  await prisma.$disconnect();
}

console.log(failures ? `\n${failures} echec(s)` : '\nTous les tests passent.');
process.exit(failures ? 1 : 0);
