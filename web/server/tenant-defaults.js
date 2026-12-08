// Catalogue de depart d'un salon : categories et services par defaut.
//
// Sous Supabase, le trigger `create_default_categories_and_services` (AFTER
// INSERT ON tenants) copiait ces modeles dans chaque nouveau salon. Il n'a pas
// ete recree lors du passage a MariaDB : les salons crees depuis demarraient
// vides. On le reimplemente ici, cote API.
//
// Source des modeles : les tables `category_templates` / `service_templates`
// si le super admin les a remplies, sinon le catalogue integre ci-dessous
// (celui que les salons crees sous Supabase ont recu).
import { prisma } from './prisma.js';

export const DEFAULT_CATEGORIES = [
  { name: 'Coiffure', type: 'service' },
  { name: 'Ongles', type: 'service' },
  { name: 'Soins', type: 'service' },
  { name: 'Massage', type: 'service' },
  { name: 'Maquillage', type: 'service' },
  { name: 'Épilation', type: 'service' },
];

export const DEFAULT_SERVICES = [
  { name: 'Coupe de cheveux', category: 'Coiffure', salonType: 'coiffure', price: 5000, duration: 30, iconEmoji: '💇', displayOrder: 1, description: 'Coupe homme, femme ou enfant réalisée par un professionnel' },
  { name: 'Coloration', category: 'Coiffure', salonType: 'coiffure', price: 15000, duration: 60, iconEmoji: '🎨', displayOrder: 2, description: 'Coloration complète ou racines avec produits de qualité' },
  { name: 'Brushing', category: 'Coiffure', salonType: 'coiffure', price: 8000, duration: 45, iconEmoji: '💨', displayOrder: 3, description: 'Brushing professionnel pour un style parfait' },
  { name: 'Lissage brésilien', category: 'Coiffure', salonType: 'coiffure', price: 25000, duration: 90, iconEmoji: '✨', displayOrder: 4, description: 'Lissage brésilien avec soin profond' },
  { name: 'Manucure', category: 'Ongles', salonType: 'beaute', price: 7000, duration: 30, iconEmoji: '💅', displayOrder: 5, description: 'Soin des ongles et pose de vernis' },
  { name: 'Pédicure', category: 'Ongles', salonType: 'beaute', price: 10000, duration: 45, iconEmoji: '🦶', displayOrder: 6, description: 'Soin des pieds et pose de vernis' },
  { name: 'Massage', category: 'Massage', salonType: 'bien-etre', price: 20000, duration: 60, iconEmoji: '💆', displayOrder: 7, description: 'Massage relaxant ou thérapeutique' },
  { name: 'Épilation', category: 'Épilation', salonType: 'beaute', price: 8000, duration: 30, iconEmoji: '🧹', displayOrder: 8, description: 'Épilation à la cire ou au fil' },
  { name: 'Maquillage', category: 'Maquillage', salonType: 'beaute', price: 15000, duration: 45, iconEmoji: '💄', displayOrder: 9, description: 'Maquillage professionnel pour toutes occasions' },
  { name: 'Soin du visage', category: 'Soins', salonType: 'beaute', price: 18000, duration: 60, iconEmoji: '🧖', displayOrder: 10, description: 'Soin complet du visage avec produits naturels' },
];

const normalize = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

/** Modeles a appliquer : tables de modeles si remplies, sinon catalogue integre. */
async function loadTemplates(db) {
  const [categoryTemplates, serviceTemplates] = await Promise.all([
    db.categoryTemplate.findMany({ orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }] }),
    db.serviceTemplate.findMany({
      where: { OR: [{ isActive: true }, { isActive: null }] },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    }),
  ]);
  if (serviceTemplates.length === 0 && categoryTemplates.length === 0) {
    return { categories: DEFAULT_CATEGORIES, services: DEFAULT_SERVICES };
  }
  const categories = categoryTemplates
    .filter((row) => !row.type || row.type === 'service')
    .map((row) => ({ name: row.name, type: 'service' }));
  const services = serviceTemplates.map((row) => ({
    name: row.name,
    category: row.categoryName || null,
    salonType: row.salonType || null,
    price: row.price ?? 5000,
    duration: row.duration ?? 30,
    iconEmoji: row.iconEmoji || '✂️',
    displayOrder: row.displayOrder ?? 0,
    description: row.description || null,
  }));
  // Une categorie citee par un service mais absente des modeles est ajoutee.
  for (const service of services) {
    if (service.category && !categories.some((c) => normalize(c.name) === normalize(service.category))) {
      categories.push({ name: service.category, type: 'service' });
    }
  }
  return { categories, services };
}

/**
 * Ajoute au salon les categories et services par defaut qui lui manquent
 * (comparaison par nom, sans tenir compte des accents ni de la casse). Ne
 * modifie ni ne supprime jamais rien : un service deja personnalise est garde
 * tel quel. Retourne le nombre de lignes creees.
 */
export async function addDefaultCatalog(tenantId, db = prisma) {
  const { categories, services } = await loadTemplates(db);
  const [existingCategories, existingServices] = await Promise.all([
    db.category.findMany({ where: { tenantId }, select: { id: true, name: true, type: true } }),
    db.service.findMany({ where: { tenantId }, select: { name: true } }),
  ]);

  const categoryIds = new Map();
  for (const row of existingCategories) {
    if (!row.type || row.type === 'service') categoryIds.set(normalize(row.name), row.id);
  }

  let createdCategories = 0;
  for (const category of categories) {
    const key = normalize(category.name);
    if (!key || categoryIds.has(key)) continue;
    const created = await db.category.create({
      data: { tenantId, name: category.name.slice(0, 100), type: category.type || 'service' },
      select: { id: true },
    });
    categoryIds.set(key, created.id);
    createdCategories += 1;
  }

  const serviceNames = new Set(existingServices.map((row) => normalize(row.name)));
  let createdServices = 0;
  for (const service of services) {
    const key = normalize(service.name);
    if (!key || serviceNames.has(key)) continue;
    await db.service.create({
      data: {
        tenantId,
        name: service.name.slice(0, 255),
        description: service.description,
        duration: service.duration,
        price: service.price,
        category: service.category,
        categoryId: service.category ? categoryIds.get(normalize(service.category)) ?? null : null,
        salonType: service.salonType,
        iconEmoji: service.iconEmoji,
        displayOrder: service.displayOrder,
        isActive: true,
      },
    });
    serviceNames.add(key);
    createdServices += 1;
  }

  return { categories: createdCategories, services: createdServices };
}

/**
 * Equivalent du trigger Supabase : catalogue de depart d'un salon qui vient
 * d'etre cree. Ne fait rien si le salon a deja des services ou des categories.
 * Jamais bloquant : la creation du salon ne doit pas echouer pour ca.
 */
export async function seedNewTenantSafely(tenantId) {
  if (!tenantId) return null;
  try {
    const [services, categories] = await Promise.all([
      prisma.service.count({ where: { tenantId } }),
      prisma.category.count({ where: { tenantId } }),
    ]);
    if (services > 0 || categories > 0) return null;
    return await addDefaultCatalog(tenantId);
  } catch (error) {
    console.error('[tenant-defaults] catalogue par defaut non cree pour', tenantId, error);
    return null;
  }
}
