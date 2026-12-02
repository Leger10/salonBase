import { prisma } from './prisma.js';
import { HttpError } from './middleware/auth.js';

import { PACKS, branchLimitForMonthlyPrice, branchLimitForPlan, monthlyEquivalentPrice } from './subscription-packs.js';

const DEFAULT_MAX_MONTHLY_PRICE = Math.max(...PACKS.map((pack) => pack.monthly));

function dateAtEndOfDay(value) {
  if (!value) return null;
  const date = value instanceof Date ? new Date(value) : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  date.setUTCHours(23, 59, 59, 999);
  return date;
}

function durationInMonths(value) {
  const match = String(value ?? '').match(/\d+/);
  return Math.max(1, Number(match?.[0] ?? 1));
}

function planDurationInMonths(plan) {
  const namedDuration = String(plan.name ?? '').match(/\b(\d+)\s*(?:mois|months?)\b/i);
  return Math.max(
    1,
    Number(namedDuration?.[1] ?? plan.durationMonths) || 1
  );
}

// Succursales autorisées (en plus du salon principal) selon le prix mensuel :
// Essentiel (5 000 F) → 0, Duo (10 000 F) → 1, Réseau (25 000 F) → illimité.
export function branchCountForMonthlyPrice(monthlyPrice) {
  return branchLimitForMonthlyPrice(monthlyPrice);
}

function ignoreMissingSubscriptionTable(error) {
  // Base de production importee sans les tables d'abonnements.
  if (error?.code === 'P2021') {
    console.warn('[subscriptions] table absente : repli sur les champs de l etablissement');
    return null;
  }
  throw error;
}

export async function getSubscriptionEntitlement(tenantId) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: {
      id: true,
      parentTenantId: true,
      subscriptionPlan: true,
      subscriptionStatus: true,
      subscriptionStart: true,
      subscriptionEnd: true,
      subscriptionMode: true,
      externalPaymentExpiry: true,
    },
  });
  if (!tenant) throw new HttpError(404, 'TENANT_NOT_FOUND', 'Etablissement introuvable.');

  const rootTenantId = tenant.parentTenantId ?? tenant.id;
  const root = rootTenantId === tenant.id
    ? tenant
    : await prisma.tenant.findUnique({
        where: { id: rootTenantId },
        select: {
          id: true,
          subscriptionPlan: true,
          subscriptionStatus: true,
          subscriptionStart: true,
          subscriptionEnd: true,
          subscriptionMode: true,
          externalPaymentExpiry: true,
        },
      });
  if (!root) throw new HttpError(404, 'TENANT_NOT_FOUND', 'Salon principal introuvable.');

  const [latestSubscription, activeSubscription, plansResult, branchesCount] = await Promise.all([
    prisma.subscription.findFirst({
      where: { tenantId: rootTenantId },
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true,
        plan: true,
        duration: true,
        amount: true,
        status: true,
        startDate: true,
        endDate: true,
        paymentMethod: true,
        autoRenew: true,
        maxEmployees: true,
        maxServices: true,
        maxProducts: true,
        features: true,
        createdAt: true,
      },
    }).catch(ignoreMissingSubscriptionTable),
    prisma.subscription.findFirst({
      where: { tenantId: rootTenantId, status: 'active' },
      orderBy: [{ endDate: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        plan: true,
        duration: true,
        amount: true,
        status: true,
        startDate: true,
        endDate: true,
        paymentMethod: true,
        autoRenew: true,
        maxEmployees: true,
        maxServices: true,
        maxProducts: true,
        features: true,
        createdAt: true,
      },
    }).catch(ignoreMissingSubscriptionTable),
    prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      select: { name: true, price: true, durationMonths: true },
    }).catch(ignoreMissingSubscriptionTable),
    prisma.tenant.count({ where: { parentTenantId: rootTenantId } }),
  ]);

  const mode = root.subscriptionMode ?? 'subscription';
  const plans = plansResult ?? [];
  const endDate = activeSubscription
    ? dateAtEndOfDay(activeSubscription.endDate)
    : mode === 'external'
      ? dateAtEndOfDay(root.externalPaymentExpiry)
      : dateAtEndOfDay(root.subscriptionEnd);
  const now = new Date();
  // Base importee sans historique d'abonnements (tables absentes ou vides) :
  // on retombe sur les dates portees par l'etablissement lui-meme.
  const legacyActive = !latestSubscription
    && Boolean(endDate && endDate > now);
  const isActive = mode === 'free'
    || Boolean(activeSubscription && endDate && endDate > now)
    || (mode === 'external' && Boolean(endDate && endDate > now))
    || legacyActive;
  const daysRemaining = endDate
    ? Math.ceil((endDate.getTime() - now.getTime()) / 86400000)
    : 0;

  const maxMonthlyPrice = plans.length
    ? Math.max(...plans.map((plan) =>
        monthlyEquivalentPrice(plan.price, planDurationInMonths(plan))
      ))
    : DEFAULT_MAX_MONTHLY_PRICE;
  const maxBranches = branchCountForMonthlyPrice(maxMonthlyPrice);

  const matchingPlan = activeSubscription
    ? await prisma.subscriptionPlan.findFirst({
        where: { name: activeSubscription.plan, isActive: true },
          select: { name: true, price: true, durationMonths: true },
      }).catch(ignoreMissingSubscriptionTable)
    : null;
  const monthlyPrice = matchingPlan
    ? monthlyEquivalentPrice(matchingPlan.price, planDurationInMonths(matchingPlan))
    : activeSubscription
      ? monthlyEquivalentPrice(activeSubscription.amount, durationInMonths(activeSubscription.duration))
      : 0;
  const planBranchLimit = matchingPlan
    ? branchLimitForPlan({ ...matchingPlan, durationMonths: planDurationInMonths(matchingPlan) })
    : branchCountForMonthlyPrice(monthlyPrice);
  const branchLimit = legacyActive
    ? maxBranches
    : Math.min(maxBranches, planBranchLimit);
  const selectedSubscription = isActive && activeSubscription ? activeSubscription : latestSubscription;
  const currentSubscription = selectedSubscription
    ? {
        ...selectedSubscription,
        amount: Number(selectedSubscription.amount),
        start_date: selectedSubscription.startDate,
        end_date: selectedSubscription.endDate,
        payment_method: selectedSubscription.paymentMethod,
        auto_renew: selectedSubscription.autoRenew,
        max_employees: selectedSubscription.maxEmployees,
        max_services: selectedSubscription.maxServices,
        max_products: selectedSubscription.maxProducts,
        created_at: selectedSubscription.createdAt,
      }
    : null;

  return {
    rootTenantId,
    plan: activeSubscription?.plan ?? root.subscriptionPlan,
    status: activeSubscription && isActive ? 'active' : root.subscriptionStatus,
    mode,
    endDate: endDate?.toISOString() ?? null,
    daysRemaining,
    isActive,
    monthlyPrice,
    branchLimit,
    maxBranches,
    branchesCount,
    remainingBranches: Math.max(0, branchLimit - branchesCount),
    currentSubscription,
  };
}

// Visibilite publique : un etablissement est partenaire des que son
// abonnement est marque actif (statut administre par le super admin) ou
// qu'un abonnement en cours / mode externe valide le rend actif. Le statut
// "active" reste prioritaire pour ne pas masquer un salon dont le super admin
// a explicitement active l'abonnement, meme si les dates importees sont
// incompletes.
export function isTenantPubliclyVisible(tenant, entitlement) {
  return Boolean(tenant?.subscriptionStatus === 'active' || entitlement?.isActive);
}

export async function assertSubscriptionActive(ctx) {
  if (ctx.role !== 'admin' || !ctx.tenantId) return null;
  const entitlement = await getSubscriptionEntitlement(ctx.tenantId);
  if (!entitlement.isActive) {
    throw new HttpError(
      403,
      'SUBSCRIPTION_EXPIRED',
      'Abonnement expiré. Renouvelez votre abonnement pour gérer vos salons.'
    );
  }
  return entitlement;
}
