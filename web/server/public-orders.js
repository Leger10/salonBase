// Commande publique depuis la vitrine d'un salon (/showcase/<slug>/gallery).
//
// Le visiteur n'a pas de session : il ne peut ni modifier une promotion ni
// fixer lui-meme les prix. Tout ce qui engage le salon est donc fait ICI, cote
// serveur, dans une seule transaction :
//   - prix relus en base (produits / services actifs du salon) ;
//   - code promo valide pour CE salon (actif, dans ses dates, minimum d'achat,
//     limite d'utilisations) puis compteur incremente de facon atomique ;
//   - numero de recu, transaction et lignes de commande crees ensemble.
// Si une etape echoue, rien n'est ecrit (ni commande, ni utilisation du code).
import { randomUUID } from 'node:crypto';
import { prisma } from './prisma.js';
import { HttpError } from './middleware/auth.js';

const MAX_ITEMS = 50;
const MAX_QUANTITY = 999;
const MAX_RECEIPT_ATTEMPTS = 5;

const toNumber = (value) => (value === null || value === undefined ? 0 : Number(value));
const round2 = (value) => Math.round(value * 100) / 100;

/** Date du jour (UTC, minuit) : meme reference que l'ancien filtre du front. */
function todayUtc() {
  return new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
}

function cleanText(value, max) {
  return String(value ?? '').trim().slice(0, max);
}

/** Normalise le panier recu : id, origine (produit / service) et quantite. */
function parseItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new HttpError(400, 'CART_EMPTY', 'Votre panier est vide.');
  }
  if (rawItems.length > MAX_ITEMS) {
    throw new HttpError(400, 'CART_TOO_LARGE', 'Trop d’articles dans le panier.');
  }
  const merged = new Map();
  for (const raw of rawItems) {
    const id = cleanText(raw?.id, 36);
    const source = raw?.source === 'services' || raw?.source === 'products' ? raw.source : 'unknown';
    const quantity = Math.floor(Number(raw?.quantity));
    if (!id || !Number.isFinite(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new HttpError(400, 'INVALID_ITEM', 'Article du panier invalide.');
    }
    const key = `${source}:${id}`;
    const previous = merged.get(key);
    merged.set(key, { id, source, quantity: (previous?.quantity ?? 0) + quantity });
  }
  return [...merged.values()];
}

/** Relit les prix en base : le prix envoye par le navigateur est ignore. */
async function priceItems(tenantId, items) {
  // Origine inconnue (produit propose depuis la recherche) : on cherche dans
  // les deux tables, les produits d'abord.
  const productIds = items.filter((i) => i.source !== 'services').map((i) => i.id);
  const serviceIds = items.filter((i) => i.source !== 'products').map((i) => i.id);
  const [products, services] = await Promise.all([
    productIds.length
      ? prisma.product.findMany({
          where: { id: { in: productIds }, tenantId, isActive: true },
          select: { id: true, name: true, sellingPrice: true },
        })
      : [],
    serviceIds.length
      ? prisma.service.findMany({
          where: { id: { in: serviceIds }, tenantId, isActive: true },
          select: { id: true, name: true, price: true },
        })
      : [],
  ]);
  const productById = new Map(products.map((p) => [p.id, p]));
  const serviceById = new Map(services.map((s) => [s.id, s]));

  return items.map((item) => {
    const product = item.source !== 'services' ? productById.get(item.id) : null;
    const ref = product ?? (item.source !== 'products' ? serviceById.get(item.id) : null);
    if (!ref) {
      throw new HttpError(404, 'ITEM_NOT_FOUND', 'Un article du panier n’est plus disponible.');
    }
    const unitPrice = Math.round(toNumber(product ? ref.sellingPrice : ref.price));
    return {
      ...item,
      source: product ? 'products' : 'services',
      name: ref.name,
      unitPrice,
      totalPrice: unitPrice * item.quantity,
    };
  });
}

/** Montant de la remise d'une promotion sur un sous-total. */
export function computeDiscount(promotion, subTotal) {
  const value = toNumber(promotion.value);
  if (promotion.type === 'percentage') {
    return round2(Math.min(subTotal, subTotal * (Math.min(value, 100) / 100)));
  }
  if (promotion.type === 'fixed') {
    return round2(Math.min(value, subTotal));
  }
  // Service offert / 1 achete = 1 offert : se gerent au salon, pas en ligne.
  throw new HttpError(
    400,
    'PROMO_NOT_APPLICABLE',
    'Ce code promo s’utilise directement au salon.'
  );
}

/**
 * Cherche le code promo du salon et verifie qu'il s'applique a ce panier.
 * Renvoie la promotion ; leve une HttpError lisible sinon.
 */
export async function findApplicablePromotion(tenantId, rawCode, subTotal, db = prisma) {
  const code = cleanText(rawCode, 50).toUpperCase();
  if (!code) throw new HttpError(400, 'PROMO_REQUIRED', 'Veuillez entrer un code promo.');
  const today = todayUtc();
  const promotion = await db.promotion.findFirst({
    where: {
      tenantId,
      tenant: { isActive: true },
      code,
      isActive: true,
      endDate: { gte: today },
      OR: [{ startDate: null }, { startDate: { lte: today } }],
    },
  });
  if (!promotion) {
    throw new HttpError(404, 'PROMO_INVALID', 'Code promo invalide ou expiré.');
  }
  const maxUses = promotion.maxUses ?? 0;
  if (maxUses > 0 && (promotion.usedCount ?? 0) >= maxUses) {
    throw new HttpError(409, 'PROMO_EXHAUSTED', 'Ce code promo a atteint sa limite d’utilisation.');
  }
  const minPurchase = toNumber(promotion.minPurchase);
  if (minPurchase > 0 && subTotal < minPurchase) {
    throw new HttpError(
      400,
      'PROMO_MIN_PURCHASE',
      `Montant minimum requis : ${minPurchase.toLocaleString('fr-FR')} FCFA.`
    );
  }
  return promotion;
}

/**
 * Incremente le compteur d'utilisations sans jamais depasser la limite, meme
 * si deux clients valident en meme temps : la condition est evaluee par MySQL
 * au moment de l'ecriture.
 */
async function consumePromotion(tx, promotion) {
  const maxUses = promotion.maxUses ?? 0;
  const where = maxUses > 0
    ? { id: promotion.id, isActive: true, OR: [{ usedCount: null }, { usedCount: { lt: maxUses } }] }
    : { id: promotion.id, isActive: true };
  const result = await tx.promotion.updateMany({
    where,
    data: { usedCount: { increment: 1 }, updatedAt: new Date() },
  });
  if (result.count !== 1) {
    throw new HttpError(409, 'PROMO_EXHAUSTED', 'Ce code promo a atteint sa limite d’utilisation.');
  }
}

/**
 * Prochain numero de recu du salon. La colonne est unique pour TOUTE la
 * plateforme alors que chaque salon numerote a partir de RCP-0001 : le numero
 * suivant peut deja appartenir a un autre salon (c'etait l'erreur 500 de la
 * vitrine). On essaie les numeros suivants, puis on ajoute un suffixe
 * aleatoire, qui garde le numero lisible et la suite du salon.
 */
async function nextReceiptNumber(tx, tenantId, attempt) {
  // Plus grand numero parmi les derniers recus : un recu d'un autre format
  // (saisi a la caisse...) ne doit pas faire repartir la suite a 1.
  const recent = await tx.transaction.findMany({
    where: { tenantId, receiptNumber: { startsWith: 'RCP-' } },
    orderBy: { createdAt: 'desc' },
    take: 20,
    select: { receiptNumber: true },
  });
  const lastNumber = recent.reduce((max, row) => {
    const match = row.receiptNumber?.match(/^RCP-(\d+)/);
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);
  const base = `RCP-${String(lastNumber + 1 + Math.min(attempt, 2)).padStart(4, '0')}`;
  return attempt < 3 ? base : `${base}-${randomUUID().slice(0, 6).toUpperCase()}`;
}

/** Fiche client du salon fournie par la vitrine, ignoree si elle n'est pas a lui. */
async function resolveClient(tenantId, clientId) {
  const id = cleanText(clientId, 36);
  if (!id) return null;
  const client = await prisma.client.findFirst({ where: { id, tenantId }, select: { id: true } });
  return client?.id ?? null;
}

const isUniqueViolation = (error) => error?.code === 'P2002';

/** Cree la commande publique. `body` : JSON recu de la vitrine. */
export async function createPublicOrder(body = {}) {
  const tenantId = cleanText(body.tenant_id, 36);
  if (!tenantId) throw new HttpError(400, 'TENANT_REQUIRED', 'tenant_id requis.');
  const tenant = await prisma.tenant.findFirst({
    where: { id: tenantId, isActive: true },
    select: { id: true },
  });
  if (!tenant) throw new HttpError(403, 'TENANT_FORBIDDEN', 'Etablissement inconnu ou inactif.');

  const customerName = cleanText(body.customer_name, 255);
  const customerPhone = cleanText(body.customer_phone, 50);
  if (!customerName) throw new HttpError(400, 'NAME_REQUIRED', 'Veuillez entrer votre nom.');
  if (!customerPhone) throw new HttpError(400, 'PHONE_REQUIRED', 'Veuillez entrer votre numéro de téléphone.');

  const lines = await priceItems(tenantId, parseItems(body.items));
  const subTotal = lines.reduce((sum, line) => sum + line.totalPrice, 0);
  const clientId = await resolveClient(tenantId, body.client_id);
  const promoCode = cleanText(body.promo_code, 50);
  const description = lines.map((l) => `${l.quantity} × ${l.name}`).join(', ').slice(0, 2000);

  for (let attempt = 0; attempt < MAX_RECEIPT_ATTEMPTS; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        let promotion = null;
        let discount = 0;
        if (promoCode) {
          promotion = await findApplicablePromotion(tenantId, promoCode, subTotal, tx);
          discount = computeDiscount(promotion, subTotal);
          await consumePromotion(tx, promotion);
        }
        const total = round2(Math.max(0, subTotal - discount));
        const receiptNumber = await nextReceiptNumber(tx, tenantId, attempt);

        const created = await tx.transaction.create({
          data: {
            tenantId,
            clientId,
            amount: subTotal,
            totalAfterDiscount: total,
            discountAmount: discount,
            discountCode: promotion?.code ?? null,
            promosApplied: promotion
              ? [{
                  id: promotion.id,
                  code: promotion.code,
                  type: promotion.type,
                  value: toNumber(promotion.value),
                  amount: discount,
                }]
              : [],
            paymentMethod: 'pending',
            receiptNumber,
            status: 'pending',
            transactionDate: new Date(),
            transactionType: 'product_sale',
            source: 'gallery_order',
            customerName,
            customerPhone,
            description,
            transactionLines: {
              create: lines.map((line) => ({
                // transaction_lines.product_id pointe vers `products` : un
                // service n'y a pas sa place (la description garde son nom).
                productId: line.source === 'products' ? line.id : null,
                quantity: line.quantity,
                unitPrice: line.unitPrice,
                totalPrice: line.totalPrice,
              })),
            },
          },
          select: {
            id: true,
            tenantId: true,
            receiptNumber: true,
            amount: true,
            discountAmount: true,
            totalAfterDiscount: true,
            discountCode: true,
            status: true,
            createdAt: true,
          },
        });

        return {
          id: created.id,
          tenant_id: created.tenantId,
          receipt_number: created.receiptNumber,
          amount: toNumber(created.amount),
          discount_amount: toNumber(created.discountAmount),
          total_after_discount: toNumber(created.totalAfterDiscount),
          discount_code: created.discountCode,
          status: created.status,
          created_at: created.createdAt?.toISOString() ?? null,
          customer_name: customerName,
          customer_phone: customerPhone,
          promo: promotion
            ? { code: promotion.code, type: promotion.type, value: toNumber(promotion.value) }
            : null,
        };
      });
    } catch (error) {
      // Numero de recu deja pris (autre salon ou commande simultanee) : on
      // rejoue toute la transaction, le compteur promo a ete annule avec elle.
      if (isUniqueViolation(error) && attempt < MAX_RECEIPT_ATTEMPTS - 1) continue;
      throw error;
    }
  }
  throw new HttpError(503, 'ORDER_RETRY', 'Commande momentanément impossible, réessayez.');
}

/** Verification d'un code promo (sans le consommer) pour afficher la remise. */
export async function checkPublicPromo(body = {}) {
  const tenantId = cleanText(body.tenant_id, 36);
  if (!tenantId) throw new HttpError(400, 'TENANT_REQUIRED', 'tenant_id requis.');
  const subTotal = Math.max(0, toNumber(body.sub_total));
  const promotion = await findApplicablePromotion(tenantId, body.code, subTotal);
  const discount = computeDiscount(promotion, subTotal);
  return {
    id: promotion.id,
    code: promotion.code,
    name: promotion.name,
    type: promotion.type,
    value: toNumber(promotion.value),
    min_purchase: toNumber(promotion.minPurchase),
    discount_amount: discount,
  };
}
