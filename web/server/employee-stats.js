import { prisma } from './prisma.js';
import { HttpError, requireAuth, requireRole } from './middleware/auth.js';
import { tenantWhere } from './middleware/auth.js';

const STATUSES_TICKETS = ['completed', 'closed', 'finished', 'paid'];
const STATUSES_APPTS = ['completed', 'done', 'finished'];

/**
 * Calcule le nombre de clients traites (distincts par client_id) par employe,
 * uniquement sur les tickets ET rendez-vous assignes, et uniquement lorsque
 * l'intervention est terminee/cloturee.
 *
 * Definition : un "client traite" = client distinct (client_id) apparu dans :
 * - un ticket ASSIGNE a l'employe, avec status termine/cloture
 * - OU un appointment ASSIGNE a l'employe, avec status termine, ET client_id non null
 *
 * Un meme client peut etre traite par plusieurs employes (cas de services
 * differents) : on compte donc les occurrences distinctes (employee, client_id).
 */
export async function getEmployeeClientStats(ctx) {
  requireRole(ctx, 'admin');

  // Liste des employes du tenant (avec profil pour le nom)
  const employees = await prisma.employee.findMany({
    where: { tenantId: ctx.tenantId },
    include: { profile: { select: { fullName: true, name: true } } },
    orderBy: [{ employeeNumber: 'asc' }, { id: 'asc' }],
  });

  if (employees.length === 0) return [];

  const employeeIds = employees.map((e) => e.id);

  // Tickets termines assignes a ces employes
  const ticketPairs = await prisma.ticket.findMany({
    where: {
      tenantId: ctx.tenantId,
      assignedEmployeeId: { in: employeeIds },
      status: { in: STATUSES_TICKETS },
      clientId: { not: null },
    },
    select: { assignedEmployeeId: true, clientId: true },
  });

  // Rendez-vous termines assignes a ces employes
  const apptPairs = await prisma.appointment.findMany({
    where: {
      tenantId: ctx.tenantId,
      employeeId: { in: employeeIds },
      status: { in: STATUSES_APPTS },
      clientId: { not: null },
    },
    select: { employeeId: true, clientId: true },
  });

  // Map (employeeId -> Set(clientId)) pour garantir unicite (client traite N fois par meme employe = 1)
  const map = new Map();
  for (const e of employees) map.set(e.id, new Set());

  for (const t of ticketPairs) {
    if (!t.assignedEmployeeId || !t.clientId) continue;
    if (map.has(t.assignedEmployeeId)) map.get(t.assignedEmployeeId).add(t.clientId);
  }
  for (const a of apptPairs) {
    if (!a.employeeId || !a.clientId) continue;
    if (map.has(a.employeeId)) map.get(a.employeeId).add(a.clientId);
  }

  const stats = employees.map((e) => {
    const set = map.get(e.id) ?? new Set();
    const fullName = e.profile?.fullName ?? e.profile?.name ?? `Employé #${e.employeeNumber ?? ''}`;
    return {
      employeeId: e.id,
      profileId: e.profileId,
      employeeNumber: e.employeeNumber,
      name: fullName,
      isActive: e.isActive === true,
      clientsHandledDistinct: set.size,
    };
  });

  // Classement : nombre decroissant, puis nom
  stats.sort((a, b) => {
    if (b.clientsHandledDistinct !== a.clientsHandledDistinct) return b.clientsHandledDistinct - a.clientsHandledDistinct;
    return a.name.localeCompare(b.name);
  });

  return stats;
}

// --- Classement des employes ------------------------------------------------
//
// Permet a l'admin de mettre ses employes en competition et de primer les
// meilleurs. Trois criteres, sur la periode choisie :
//   - CA encaisse : transactions « completed » rattachees a l'employe
//     (meme regle que la caisse, montant net apres remise) ;
//   - clients servis : tickets et rendez-vous termines qui lui sont assignes ;
//   - note du public : moyenne des avis laisses par les clients.
// Score sur 100 = 40 (CA, relatif au meilleur) + 40 (clients servis, relatif
// au meilleur) + 20 (note / 5). Sans avis, la note ne rapporte rien.
const RANKING_TICKET_STATUSES = ['completed', 'archived', 'served', 'closed', 'finished', 'paid'];
const RANKING_APPT_STATUSES = ['completed', 'done', 'finished'];

export const RANKING_WEIGHTS = { revenue: 40, clients: 40, rating: 20 };

export async function getEmployeeRanking(ctx, { from = null, to = null } = {}) {
  requireRole(ctx, 'admin');

  const employees = await prisma.employee.findMany({
    where: { tenantId: ctx.tenantId, archivedAt: null },
    include: { profile: { select: { name: true, image: true } } },
    orderBy: [{ employeeNumber: 'asc' }, { id: 'asc' }],
  });
  if (employees.length === 0) return { period: { from, to }, weights: RANKING_WEIGHTS, employees: [] };
  const ids = employees.map((e) => e.id);

  const range = (field) => (from || to ? { [field]: { ...(from ? { gte: from } : {}), ...(to ? { lt: to } : {}) } } : {});

  const [transactions, tickets, appointments, reviews] = await Promise.all([
    // Tout encaissement du salon : il est attribué à l'employé indiqué, sinon
    // à celui du rendez-vous ou du ticket payé (la caisse ne renseigne pas
    // toujours employee_id).
    prisma.transaction.findMany({
      where: { tenantId: ctx.tenantId, status: 'completed', amount: { gt: 0 }, ...range('transactionDate') },
      select: {
        employeeId: true,
        amount: true,
        totalAfterDiscount: true,
        appointment: { select: { employeeId: true } },
        ticket: { select: { assignedEmployeeId: true } },
      },
    }),
    prisma.ticket.findMany({
      where: { tenantId: ctx.tenantId, assignedEmployeeId: { in: ids }, status: { in: RANKING_TICKET_STATUSES }, ...range('createdAt') },
      select: { assignedEmployeeId: true },
    }),
    prisma.appointment.findMany({
      where: { tenantId: ctx.tenantId, employeeId: { in: ids }, status: { in: RANKING_APPT_STATUSES }, ...range('appointmentDate') },
      select: { employeeId: true },
    }),
    prisma.review.findMany({
      where: { tenantId: ctx.tenantId, employeeId: { in: ids }, ...range('createdAt') },
      select: { employeeId: true, rating: true },
    }),
  ]);

  const stats = new Map(ids.map((id) => [id, { revenue: 0, tickets: 0, appointments: 0, ratingSum: 0, ratingCount: 0 }]));
  for (const t of transactions) {
    const owner = t.employeeId || t.appointment?.employeeId || t.ticket?.assignedEmployeeId;
    if (!owner || !stats.has(owner)) continue;
    const net = Number(t.totalAfterDiscount) > 0 ? Number(t.totalAfterDiscount) : Number(t.amount);
    stats.get(owner).revenue += net;
  }
  for (const t of tickets) stats.get(t.assignedEmployeeId).tickets += 1;
  for (const a of appointments) stats.get(a.employeeId).appointments += 1;
  for (const r of reviews) {
    const s = stats.get(r.employeeId);
    s.ratingSum += Number(r.rating) || 0;
    s.ratingCount += 1;
  }

  const rows = employees.map((e) => {
    const s = stats.get(e.id);
    const rating = s.ratingCount ? s.ratingSum / s.ratingCount : null;
    return {
      employeeId: e.id,
      employeeNumber: e.employeeNumber,
      name: e.profile?.name || `Employé #${e.employeeNumber ?? ''}`,
      avatar: e.profile?.image ?? null,
      position: e.position ?? null,
      isActive: e.isActive !== false,
      revenue: Math.round(s.revenue),
      ticketsServed: s.tickets,
      appointmentsServed: s.appointments,
      clientsServed: s.tickets + s.appointments,
      rating: rating === null ? null : Math.round(rating * 10) / 10,
      ratingCount: s.ratingCount,
    };
  });

  const maxRevenue = Math.max(0, ...rows.map((r) => r.revenue));
  const maxClients = Math.max(0, ...rows.map((r) => r.clientsServed));
  for (const r of rows) {
    const revenuePts = maxRevenue ? (r.revenue / maxRevenue) * RANKING_WEIGHTS.revenue : 0;
    const clientsPts = maxClients ? (r.clientsServed / maxClients) * RANKING_WEIGHTS.clients : 0;
    const ratingPts = r.rating ? (r.rating / 5) * RANKING_WEIGHTS.rating : 0;
    r.scoreDetail = {
      revenue: Math.round(revenuePts * 10) / 10,
      clients: Math.round(clientsPts * 10) / 10,
      rating: Math.round(ratingPts * 10) / 10,
    };
    r.score = Math.round((revenuePts + clientsPts + ratingPts) * 10) / 10;
  }

  rows.sort((a, b) => b.score - a.score || b.revenue - a.revenue || a.name.localeCompare(b.name));
  rows.forEach((r, i) => { r.rank = i + 1; });
  return { period: { from, to }, weights: RANKING_WEIGHTS, employees: rows };
}
