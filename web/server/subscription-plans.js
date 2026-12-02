// Catalogue partagé des packs d'abonnement.
//
// Le super administrateur gère les packs depuis /super-admin/subscriptions/plans
// et les admins de salon les voient sur /admin/subscription. Les deux pages
// lisent la même table « subscription_plans » : toute activation, désactivation
// ou modification faite par le super admin s'applique donc automatiquement.
//
// Offre officielle (02/12/2026) : voir server/subscription-packs.js
// (Essentiel 5 000 F/mois, Duo 10 000 F/mois, Réseau 25 000 F/mois ;
// l'annuel vaut 10 mois). Au premier démarrage où aucun pack officiel
// n'existe, on les crée et on DÉSACTIVE (sans les supprimer) les anciens packs :
// les abonnements en cours qui y font référence restent valides. Ensuite on ne
// touche plus au catalogue, que le super admin gère librement.
import { prisma } from './prisma.js';
import { OFFICIAL_PLANS } from './subscription-packs.js';

export const DEFAULT_SUBSCRIPTION_PLANS = OFFICIAL_PLANS;

/** Installe l'offre officielle une seule fois. */
export async function seedSubscriptionPlans() {
  const ids = OFFICIAL_PLANS.map((plan) => plan.id);
  const existing = await prisma.subscriptionPlan.count({ where: { id: { in: ids } } });
  if (existing > 0) return { seeded: 0, deactivated: 0, existing };

  const retired = await prisma.subscriptionPlan.updateMany({
    where: { id: { notIn: ids }, isActive: true },
    data: { isActive: false, updatedAt: new Date() },
  });
  await prisma.subscriptionPlan.createMany({ data: OFFICIAL_PLANS });
  return { seeded: OFFICIAL_PLANS.length, deactivated: retired.count, existing: 0 };
}
