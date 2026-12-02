// Packs d'abonnement officiels BeautyFlow — SOURCE UNIQUE, partagée par le
// serveur (création du catalogue, droits aux succursales) et par l'interface
// (page abonnement des admins, alerte de renouvellement).
//
// Offre validée par le porteur du projet (02/12/2026) :
//   • Essentiel : 1 salon ................... 5 000 F/mois ·  50 000 F/an
//   • Duo       : 2 établissements ......... 10 000 F/mois · 100 000 F/an
//   • Réseau    : 3 établissements et plus . 25 000 F/mois · 250 000 F/an
// L'annuel vaut 10 mois : 2 mois offerts.
//
// Un « établissement » = le salon principal + ses succursales. Le nombre de
// succursales autorisées (en plus du salon principal) découle du prix mensuel
// du pack, pour rester juste même si le super admin ajuste un prix.

export const ANNUAL_MONTHS_PAID = 10; // 12 mois pour le prix de 10
export const UNLIMITED_BRANCHES = 999;

export const PACKS = [
  {
    key: 'essentiel',
    name: 'Essentiel',
    icon: '💈',
    establishments: '1 salon',
    description: '💈 Pour un salon (1 établissement)',
    monthly: 5000,
    maxBranches: 0,
    maxEmployees: 10,
    maxServices: 50,
    maxProducts: 100,
    features: [
      '1 établissement',
      'Rendez-vous et tickets en ligne',
      'File d’attente et écran TV',
      'Caisse et encaissements',
      'Cartes cadeaux et boutique',
      'Clients, fidélité et statistiques',
    ],
  },
  {
    key: 'duo',
    name: 'Duo',
    icon: '✂️',
    establishments: '2 établissements',
    description: '✂️ Pour un salon avec une succursale (2 établissements)',
    monthly: 10000,
    maxBranches: 1,
    maxEmployees: 25,
    maxServices: 100,
    maxProducts: 200,
    features: [
      '2 établissements (salon + 1 succursale)',
      'Toutes les fonctionnalités Essentiel',
      'Gestion multi-établissement',
      'Statistiques par établissement',
    ],
  },
  {
    key: 'reseau',
    name: 'Réseau',
    icon: '👑',
    establishments: '3 établissements et +',
    description: '👑 Pour les réseaux de 3 établissements et plus',
    monthly: 25000,
    maxBranches: UNLIMITED_BRANCHES,
    maxEmployees: 100,
    maxServices: 300,
    maxProducts: 500,
    features: [
      '3 établissements et plus',
      'Toutes les fonctionnalités Duo',
      'Succursales illimitées',
      'Accompagnement prioritaire',
    ],
  },
];

/** Les 6 packs du catalogue (3 offres × mensuel / annuel). */
export const OFFICIAL_PLANS = PACKS.flatMap((pack) => [
  {
    id: `pack_${pack.key}_mensuel`,
    name: pack.name,
    description: pack.description,
    price: pack.monthly,
    durationMonths: 1,
    pack,
  },
  {
    id: `pack_${pack.key}_annuel`,
    name: `${pack.name} - 1 an`,
    description: `${pack.icon} Offre annuelle : 2 mois offerts`,
    price: pack.monthly * ANNUAL_MONTHS_PAID,
    durationMonths: 12,
    pack,
  },
]).map(({ pack, ...plan }) => ({
  ...plan,
  currency: 'FCFA',
  maxEmployees: pack.maxEmployees,
  maxServices: pack.maxServices,
  maxProducts: pack.maxProducts,
  features: pack.features,
  isActive: true,
}));

/**
 * Succursales autorisées (en plus du salon principal) selon le prix mensuel
 * d'un pack : < 10 000 F → 0 ; 10 000 à 24 999 F → 1 ; ≥ 25 000 F → illimité.
 */
export function branchLimitForMonthlyPrice(monthlyPrice) {
  const price = Number(monthlyPrice) || 0;
  const sorted = [...PACKS].sort((a, b) => b.monthly - a.monthly);
  const pack = sorted.find((p) => price >= p.monthly);
  return pack ? pack.maxBranches : 0;
}

/**
 * Prix mensuel équivalent d'un plan : un plan annuel se paie 10 mois
 * (2 mois offerts), donc 100 000 F / an équivaut au Duo à 10 000 F / mois.
 */
export function monthlyEquivalentPrice(price, durationMonths) {
  const months = Math.max(1, Number(durationMonths) || 1);
  const paidMonths = months >= 12 ? (months * ANNUAL_MONTHS_PAID) / 12 : months;
  return (Number(price) || 0) / paidMonths;
}

/** Succursales autorisées pour un plan : le pack officiel s'il est reconnu, sinon le prix. */
export function branchLimitForPlan({ name, price, durationMonths } = {}) {
  const pack = packForPlanName(name);
  if (pack) return pack.maxBranches;
  return branchLimitForMonthlyPrice(monthlyEquivalentPrice(price, durationMonths));
}

/** Pack officiel correspondant à un nom de plan (« Duo - 1 an » → Duo). */
export function packForPlanName(name) {
  const value = String(name ?? '').toLowerCase();
  return PACKS.find((p) => value.startsWith(p.name.toLowerCase())) ?? null;
}

/** Libellé lisible d'un nombre de succursales. */
export function branchLimitLabel(limit) {
  if (limit >= UNLIMITED_BRANCHES) return 'succursales illimitées';
  if (limit <= 0) return 'aucune succursale';
  return `${limit} succursale${limit > 1 ? 's' : ''}`;
}
