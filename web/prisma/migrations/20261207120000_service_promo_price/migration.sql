-- Prix promotionnel facultatif d'un service.
-- NULL = pas de promo. Pris en compte seulement si 0 < promo_price < price :
-- c'est alors le prix réellement facturé (réservation, commande, caisse).

-- AlterTable
ALTER TABLE `services` ADD COLUMN `promo_price` DECIMAL(10, 2) NULL;
