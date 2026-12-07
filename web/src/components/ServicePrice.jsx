import React from 'react';
import { cn } from '@/lib/utils';
import {
  promoDiscountOf,
  promoPriceOf,
  regularPriceOf,
  formatFcfa,
} from '@/lib/servicePrice';

/**
 * Prix d'un service. Sans promo : le prix normal, tel quel. Avec un prix promo
 * valide : le prix promo, le prix normal barre et la reduction accordee.
 *
 * - `priceClassName` : style du prix affiche (prix promo ou prix normal) ;
 * - `layout` : "inline" (sur une ligne, retour a la ligne si besoin) ou
 *   "stacked" (prix promo au-dessus, prix barre et reduction en dessous) ;
 * - `showDiscount` : afficher la reduction (« −2 000 FCFA · −20 % »).
 */
export default function ServicePrice({
  service,
  className,
  priceClassName,
  strikeClassName,
  discountClassName,
  layout = 'inline',
  showDiscount = true,
}) {
  const regular = regularPriceOf(service);
  const promo = promoPriceOf(service);

  if (promo === null) {
    return <span className={cn(priceClassName, className)}>{formatFcfa(regular)}</span>;
  }

  const discount = promoDiscountOf(service);
  const stacked = layout === 'stacked';

  return (
    <span
      className={cn(
        stacked ? 'inline-flex flex-col items-start gap-0.5' : 'inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5',
        className
      )}
      aria-label={`Prix promo ${formatFcfa(promo)} au lieu de ${formatFcfa(regular)}`}
    >
      <span className={priceClassName}>{formatFcfa(promo)}</span>
      <span className={cn('inline-flex flex-wrap items-baseline gap-x-2', stacked && 'text-xs')}>
        <s className={cn('text-sm font-normal text-muted-foreground opacity-80', strikeClassName)}>
          {formatFcfa(regular)}
        </s>
        {showDiscount && (
          <span
            className={cn(
              'rounded-full bg-red-500/15 px-2 py-0.5 text-xs font-semibold text-red-600 dark:text-red-400 whitespace-nowrap',
              discountClassName
            )}
          >
            −{formatFcfa(discount.amount)} · −{discount.percent} %
          </span>
        )}
      </span>
    </span>
  );
}
