// Prix d'un service : prix normal et prix promotionnel facultatif.
//
// Un service peut avoir un `promo_price`. Il n'est pris en compte que s'il est
// strictement positif et strictement inferieur au prix normal ; c'est alors le
// prix reellement facture (reservation, commande, caisse). Toute autre valeur
// (NULL, 0, superieure ou egale au prix normal) est ignoree.
//
// La meme regle est appliquee cote serveur (server/service-price.js).

const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

/** Prix normal du service (0 si absent). */
export function regularPriceOf(service) {
  return toNumber(service?.price) ?? 0;
}

/** Prix promo valide du service, ou null s'il n'y en a pas. */
export function promoPriceOf(service) {
  const regular = regularPriceOf(service);
  const promo = toNumber(service?.promo_price);
  if (promo === null || promo <= 0 || promo >= regular) return null;
  return promo;
}

/** Prix reellement facture : le prix promo s'il est valide, sinon le prix normal. */
export function billedPriceOf(service) {
  return promoPriceOf(service) ?? regularPriceOf(service);
}

/** Vrai si le service est en promotion. */
export function hasPromo(service) {
  return promoPriceOf(service) !== null;
}

/**
 * Reduction accordee par la promo : montant et pourcentage arrondi.
 * Renvoie null si le service n'est pas en promotion.
 */
export function promoDiscountOf(service) {
  const promo = promoPriceOf(service);
  if (promo === null) return null;
  const regular = regularPriceOf(service);
  const amount = regular - promo;
  return { amount, percent: Math.round((amount / regular) * 100) };
}

/**
 * Prix a encaisser pour un rendez-vous : le prix enregistre a la reservation
 * (total_price) s'il existe, sinon le prix facture actuel du service.
 */
export function appointmentPriceOf(appointment) {
  const booked = toNumber(appointment?.total_price);
  if (booked !== null && booked > 0) return booked;
  return billedPriceOf(appointment?.service);
}

/**
 * Valide le couple prix normal / prix promo saisi dans un formulaire.
 * Renvoie un message d'erreur, ou null si la saisie est correcte.
 */
export function validatePromoPrice(price, promoPrice) {
  const promo = toNumber(promoPrice);
  if (promo === null) return 'Saisissez le prix promo, ou désactivez l’option « Prix promo »';
  if (promo <= 0) return 'Le prix promo doit être supérieur à 0';
  const regular = toNumber(price);
  if (regular !== null && promo >= regular) {
    return 'Le prix promo doit être inférieur au prix normal';
  }
  return null;
}

/** Montant en FCFA avec separateur de milliers (ex. « 2 000 FCFA »). */
export function formatFcfa(amount) {
  return `${Math.round(Number(amount) || 0).toLocaleString('fr-FR')} FCFA`;
}
