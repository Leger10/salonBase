// Règles clients partagées par Clients, Fidélité, Marketing et Analytique,
// pour que les mêmes chiffres apparaissent partout.

/** Un client est « actif » s'il est venu (ticket, RDV, achat) dans ces jours. */
export const ACTIVE_DAYS = 90;
/** Un client est « fidèle » à partir de ce nombre de visites. */
export const LOYAL_MIN_VISITS = 3;
/** Un client est « nouveau » pendant ces jours après sa création. */
export const NEW_CLIENT_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

export function daysSince(date, now = new Date()) {
  if (!date) return Infinity;
  const t = new Date(date).getTime();
  if (Number.isNaN(t)) return Infinity;
  return Math.floor((now.getTime() - t) / DAY_MS);
}

export const isActiveClient = (lastVisit, now) => daysSince(lastVisit, now) <= ACTIVE_DAYS;
export const isNewClient = (createdAt, now) => daysSince(createdAt, now) <= NEW_CLIENT_DAYS;
export const isLoyalClient = (visits) => Number(visits || 0) >= LOYAL_MIN_VISITS;

/** Paliers de fidélité selon les points (les mêmes dans tout l'admin). */
export const LOYALTY_TIERS = [
  { name: "Bronze", min: 0, icon: "🥉", className: "bg-amber-100 text-amber-800 border-amber-300" },
  { name: "Silver", min: 500, icon: "🥈", className: "bg-slate-100 text-slate-800 border-slate-300" },
  { name: "Gold", min: 1000, icon: "🥇", className: "bg-yellow-100 text-yellow-800 border-yellow-300" },
  { name: "Platinum", min: 2500, icon: "💎", className: "bg-cyan-100 text-cyan-800 border-cyan-300" },
];

export function getLoyaltyTier(points = 0) {
  const p = Number(points) || 0;
  return [...LOYALTY_TIERS].reverse().find((t) => p >= t.min) || LOYALTY_TIERS[0];
}
