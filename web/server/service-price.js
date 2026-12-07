// Prix d'un service cote serveur : prix normal et prix promotionnel facultatif.
//
// Meme regle que le front (src/lib/servicePrice.js) : le prix promo n'est pris
// en compte que si 0 < promoPrice < price ; c'est alors le prix reellement
// facture. Tout calcul serveur du prix d'un service (commande, reservation)
// doit passer par billedServicePrice().

import { HttpError } from './middleware/auth.js';

const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

/** Prix facture d'un service Prisma ({ price, promoPrice }) ou snake_case. */
export function billedServicePrice(service) {
  const regular = toNumber(service?.price) ?? 0;
  const promo = toNumber(service?.promoPrice ?? service?.promo_price);
  if (promo !== null && promo > 0 && promo < regular) return promo;
  return regular;
}

/**
 * Refuse un prix promo invalide a l'ecriture d'un service. `data` est la
 * charge utile Prisma ; `current` les lignes existantes (update sans prix).
 */
export function assertServicePromo(data, current = []) {
  if (!data || !('promoPrice' in data) || data.promoPrice === null) return;
  const promo = toNumber(data.promoPrice);
  if (promo === null || promo <= 0) {
    throw new HttpError(400, 'INVALID_PROMO_PRICE', 'Le prix promo doit etre superieur a 0.');
  }
  const prices = 'price' in data ? [data.price] : current.map((row) => row.price);
  for (const price of prices) {
    const regular = toNumber(price);
    if (regular !== null && promo >= regular) {
      throw new HttpError(
        400,
        'INVALID_PROMO_PRICE',
        'Le prix promo doit etre inferieur au prix normal.'
      );
    }
  }
}
