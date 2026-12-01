// Recherche multicritère côté public (Mes tickets, Mes rendez-vous, Mes cartes,
// Mes commandes). Le client tape UNE valeur : son nom, son téléphone (avec ou
// sans espaces, +226 ou 00226), son e-mail, un numéro de ticket ou un code
// (carte cadeau GC-…, reçu RCP-…). On en déduit les critères possibles.
//
// Confidentialité : les correspondances sont EXACTES (MySQL compare sans tenir
// compte des majuscules) ; un nom partiel ou un bout de numéro ne renvoie rien,
// pour qu'un client ne voie jamais les données d'un autre.

const DIGITS = /\D/g;

/** Les écritures possibles d'un même numéro, telles qu'elles ont pu être saisies. */
export function phoneVariants(input) {
  const raw = String(input ?? '').trim();
  let digits = raw.replace(DIGITS, '');
  if (digits.length < 6) return [];
  const local = digits.startsWith('00226') ? digits.slice(5) : digits.startsWith('226') && digits.length > 8 ? digits.slice(3) : digits;
  const pairs = (d) => d.replace(/(\d{2})(?=\d)/g, '$1 ');
  return [
    ...new Set([
      raw,
      local,
      pairs(local),
      `+226${local}`,
      `+226 ${pairs(local)}`,
      `00226${local}`,
      `00226 ${pairs(local)}`,
      `226${local}`,
    ]),
  ];
}

/** Nature de la saisie. */
export function analyzeQuery(input) {
  const value = String(input ?? '').trim();
  const digits = value.replace(DIGITS, '');
  const lettersOrSpaces = value.replace(/[\d\s+\-().]/g, '');
  return {
    value,
    isEmail: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    // Numéro court seul (ex. « 24 » ou « #24 ») : numéro de ticket du jour.
    ticketNumber: /^#?\s*\d{1,4}$/.test(value) ? Number(digits) : null,
    phones: lettersOrSpaces.length === 0 ? phoneVariants(value) : [],
    // Code de carte cadeau ou de reçu (GC-…, RCP-…).
    code: /^(GC|RCP)-[\w-]+$/i.test(value) ? value.toUpperCase() : null,
    name: /[a-zA-ZÀ-ÿ]/.test(value) && !value.includes('@') ? value : null,
  };
}

/**
 * Valeur pour une expression `.or()` : les nombres restent nus (colonnes
 * numériques, ex. ticket_number), le texte est mis entre guillemets pour
 * rester du texte (ex. un téléphone « 70000001 » sur une colonne texte).
 */
const q = (v) => (typeof v === 'number' ? String(v) : `"${String(v).replace(/"/g, '')}"`);

/**
 * Construit l'expression `.or()` à partir de paires [colonne, valeur] :
 * `col.eq."v",col2.eq."w"`. Renvoie null s'il n'y a aucun critère.
 */
export function orEq(pairs) {
  const parts = pairs.filter(([, v]) => v !== null && v !== undefined && v !== '').map(([c, v]) => `${c}.eq.${q(v)}`);
  return parts.length ? parts.join(',') : null;
}
