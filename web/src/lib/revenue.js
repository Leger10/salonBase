// Règle unique du chiffre d'affaires (CA) pour toutes les pages de l'admin.
//
// Le CA d'un salon, c'est l'argent réellement encaissé : les transactions de
// caisse au statut « completed » et de montant positif. Les rendez-vous et les
// tickets ne comptent pas par eux-mêmes : une prestation terminée mais pas
// encore payée n'est pas du CA, et une prestation payée l'est déjà via sa
// transaction (sinon elle serait comptée deux fois).
//
// Le même calcul est fait côté serveur dans /api/admin/cashier/summary.

/** Vrai si la transaction compte dans le chiffre d'affaires. */
export function isRevenueTx(tx) {
  return Boolean(tx) && tx.status === "completed" && Number(tx.amount) > 0;
}

/** Montant encaissé d'une transaction (après remise quand elle existe). */
export function txNetAmount(tx) {
  const net = Number(tx?.total_after_discount);
  return Number.isFinite(net) && net > 0 ? net : Number(tx?.amount || 0);
}

/** Somme du CA d'une liste de transactions. */
export function sumRevenue(transactions = []) {
  return transactions.reduce(
    (sum, tx) => (isRevenueTx(tx) ? sum + txNetAmount(tx) : sum),
    0,
  );
}

/**
 * Catégorie de CA d'une transaction. Les catégories sont exclusives : leur
 * somme est toujours égale au CA total.
 */
export function revenueCategory(tx) {
  const type = tx?.transaction_type;
  const source = tx?.source;
  if (type === "ticket_payment" || source === "ticket_completed" || source === "ticket_archived") return "tickets";
  if (type === "gift_card") return "gift_cards";
  if (source === "gallery_order") return "orders";
  if (type === "product_sale" || source === "cashier_sale") return "products";
  if (type === "appointment" || source === "cashier_appointment") return "appointments";
  return "other";
}

export const REVENUE_CATEGORY_LABELS = {
  tickets: "Tickets encaissés",
  appointments: "Ventes RDV",
  products: "Ventes produits",
  orders: "Commandes boutique",
  gift_cards: "Cartes cadeaux",
  other: "Autres encaissements",
};
