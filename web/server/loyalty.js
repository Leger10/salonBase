// Fidelite : attribution automatique des points a chaque encaissement.
//
// Regle du salon (table loyalty_settings, onglet « Regles » de /admin/loyalty) :
//   « amount_per_point » FCFA depenses = « points_per_amount » points.
// Par defaut : 100 FCFA = 1 point.
//
// Une transaction ne rapporte des points qu'une seule fois : la colonne
// transactions.loyalty_points sert de marqueur. Elle est NULL tant que la
// transaction n'a pas ete traitee ; on la « reserve » avec un UPDATE
// conditionnel (affectedRows = 1) avant de crediter le client, ce qui reste sur
// meme si deux requetes traitent la meme transaction en parallele.
//
// Les memes regles que src/lib/revenue.js : seules les transactions
// « completed » de montant positif comptent.
import { prisma } from './prisma.js';

const DEFAULT_RULE = { pointsPerAmount: 1, amountPerPoint: 100 };
const VISIT_TYPES = new Set(['ticket_payment', 'appointment']);

export async function getLoyaltyRule(tenantId) {
  const settings = await prisma.loyaltySetting.findFirst({
    where: { tenantId },
    select: { pointsPerAmount: true, amountPerPoint: true },
  });
  return {
    pointsPerAmount: settings?.pointsPerAmount ?? DEFAULT_RULE.pointsPerAmount,
    amountPerPoint: settings?.amountPerPoint ?? DEFAULT_RULE.amountPerPoint,
  };
}

export function pointsFor(amount, rule) {
  const per = Number(rule.amountPerPoint);
  const pts = Number(rule.pointsPerAmount);
  if (!(per > 0) || !(pts > 0) || !(amount > 0)) return 0;
  return Math.floor(amount / per) * pts;
}

const lastDigits = (phone) => {
  const digits = String(phone ?? '').replace(/\D/g, '');
  return digits.length > 9 ? digits.slice(-9) : digits;
};

/** Fiche client d'une transaction : id direct, sinon telephone dans le salon. */
async function resolveClientId(tx) {
  const direct = tx.client_id || tx.customer_id;
  if (direct) {
    const exists = await prisma.client.findFirst({
      where: { id: direct, tenantId: tx.tenant_id },
      select: { id: true },
    });
    if (exists) return exists.id;
  }
  const phone = lastDigits(tx.customer_phone);
  if (phone.length < 8) return null;
  const candidates = await prisma.client.findMany({
    where: { tenantId: tx.tenant_id, phone: { contains: phone.slice(-8) } },
    select: { id: true, phone: true },
    orderBy: { createdAt: 'asc' },
  });
  const match = candidates.find((c) => lastDigits(c.phone) === phone);
  return match?.id ?? null;
}

/**
 * Credite le client d'une transaction (points, depenses, visites, derniere
 * visite). Sans effet si la transaction n'est pas eligible ou deja traitee.
 * @returns {Promise<{points:number, clientId:string|null}|null>}
 */
export async function awardForTransaction(transactionId, rule = null) {
  const [tx] = await prisma.$queryRaw`
    SELECT id, tenant_id, client_id, customer_id, customer_phone, amount,
           total_after_discount, transaction_type, transaction_date, status, loyalty_points
    FROM transactions WHERE id = ${transactionId}
  `;
  if (!tx || tx.status !== 'completed' || !(Number(tx.amount) > 0) || tx.loyalty_points !== null) {
    return null;
  }

  // Reservation : une seule requete passe de NULL a 0.
  const claimed = await prisma.$executeRaw`
    UPDATE transactions SET loyalty_points = 0
    WHERE id = ${transactionId} AND loyalty_points IS NULL
  `;
  if (claimed !== 1) return null;

  const net = Number(tx.total_after_discount) > 0 ? Number(tx.total_after_discount) : Number(tx.amount);
  const clientId = await resolveClientId(tx);
  if (!clientId) return { points: 0, clientId: null };

  const effectiveRule = rule ?? (await getLoyaltyRule(tx.tenant_id));
  const points = pointsFor(net, effectiveRule);
  const isVisit = VISIT_TYPES.has(tx.transaction_type) ? 1 : 0;
  const visitDate = tx.transaction_date ?? new Date();

  await prisma.$transaction([
    prisma.$executeRaw`
      UPDATE clients SET
        loyalty_points = COALESCE(loyalty_points, 0) + ${points},
        total_spent = COALESCE(total_spent, 0) + ${net},
        total_visits = COALESCE(total_visits, 0) + ${isVisit},
        last_visit = CASE WHEN last_visit IS NULL OR last_visit < ${visitDate}
                          THEN ${visitDate} ELSE last_visit END
      WHERE id = ${clientId}
    `,
    prisma.$executeRaw`UPDATE transactions SET loyalty_points = ${points} WHERE id = ${transactionId}`,
  ]);
  return { points, clientId };
}

/** Variante qui ne fait jamais echouer l'appelant (encaissement deja valide). */
export async function awardSafely(transactionIds) {
  for (const id of transactionIds) {
    try {
      await awardForTransaction(id);
    } catch (error) {
      console.error('[loyalty] attribution impossible pour', id, error.message);
    }
  }
}

/**
 * Attribue les points de tout l'historique non encore traite d'un salon.
 * Declenche a la demande par l'admin (bouton dans /admin/loyalty).
 */
export async function backfillTenant(tenantId) {
  const rule = await getLoyaltyRule(tenantId);
  const rows = await prisma.$queryRaw`
    SELECT id FROM transactions
    WHERE tenant_id = ${tenantId} AND status = 'completed' AND amount > 0
      AND loyalty_points IS NULL
    ORDER BY transaction_date ASC
  `;
  let points = 0;
  let credited = 0;
  for (const { id } of rows) {
    const result = await awardForTransaction(id, rule);
    if (result?.clientId) {
      credited += 1;
      points += result.points;
    }
  }
  return { processed: rows.length, credited, points };
}
