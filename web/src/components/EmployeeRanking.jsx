// Classement des employés : CA encaissé + clients servis (tickets et RDV) +
// note du public, résumés en un score sur 100 (calcul côté serveur :
// GET /api/admin/employees/ranking). Sert à primer les meilleurs et à mettre
// l'équipe en compétition.
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Star, Ticket, Calendar, Wallet, ChevronRight, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { apiFetch } from "@/lib/api.js";

const PERIODS = [
  { id: "month", label: "Ce mois" },
  { id: "quarter", label: "3 mois" },
  { id: "year", label: "Cette année" },
  { id: "all", label: "Tout" },
];

const MEDALS = ["🥇", "🥈", "🥉"];

function periodRange(id) {
  const now = new Date();
  const ymd = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (id === "month") return { from: ymd(new Date(now.getFullYear(), now.getMonth(), 1)), to: ymd(tomorrow) };
  if (id === "quarter") return { from: ymd(new Date(now.getFullYear(), now.getMonth() - 2, 1)), to: ymd(tomorrow) };
  if (id === "year") return { from: ymd(new Date(now.getFullYear(), 0, 1)), to: ymd(tomorrow) };
  return { from: null, to: null };
}

const formatFcfa = (n) => `${Math.round(n || 0).toLocaleString("fr-FR")} FCFA`;

export default function EmployeeRanking({ compact = false, defaultPeriod = "month" }) {
  const [period, setPeriod] = useState(defaultPeriod);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { from, to } = periodRange(period);
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const qs = params.toString();
      setData(await apiFetch(`/api/admin/employees/ranking${qs ? `?${qs}` : ""}`));
    } catch (e) {
      console.error("Classement des employés indisponible:", e);
      setError("Classement indisponible pour le moment.");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    load();
  }, [load]);

  const rows = (data?.employees || []).filter((r) => r.isActive);
  const shown = compact ? rows.slice(0, 5) : rows;
  const weights = data?.weights || { revenue: 40, clients: 40, rating: 20 };

  return (
    <Card className={compact ? "lg:col-span-3 border-none shadow-md" : "border-none shadow-md"}>
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Classement des employés
            </CardTitle>
            {!compact && (
              <CardDescription className="mt-1">
                Score sur 100 : CA encaissé ({weights.revenue} pts), clients servis par ticket ou
                rendez-vous ({weights.clients} pts) et note du public ({weights.rating} pts).
                Les deux premiers critères sont comparés au meilleur de l'équipe.
              </CardDescription>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          {PERIODS.map((p) => (
            <Button
              key={p.id}
              size="sm"
              variant={period === p.id ? "default" : "outline"}
              className="h-7 px-2 text-xs"
              onClick={() => setPeriod(p.id)}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <p className="text-center text-sm text-muted-foreground py-8">{error}</p>
        ) : shown.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Aucun employé pour le moment</p>
        ) : (
          <div className="space-y-3">
            {shown.map((r) => (
              <div
                key={r.employeeId}
                className={`rounded-lg p-3 ${r.rank <= 3 && r.score > 0 ? "bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200/60 dark:border-yellow-900/40" : "bg-muted/30"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 text-center text-lg font-bold shrink-0">
                      {r.rank <= 3 && r.score > 0 ? MEDALS[r.rank - 1] : `#${r.rank}`}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{r.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Employé #{r.employeeNumber ?? "-"}
                        {r.position ? ` · ${r.position}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-primary">{r.score}</p>
                    <p className="text-[10px] text-muted-foreground -mt-1">/ 100</p>
                  </div>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${Math.min(100, r.score)}%` }} />
                </div>
                <div className={`mt-2 grid gap-2 text-xs ${compact ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}`}>
                  <span className="flex items-center gap-1" title="CA encaissé">
                    <Wallet className="h-3 w-3 text-green-600" /> {formatFcfa(r.revenue)}
                  </span>
                  <span className="flex items-center gap-1" title="Clients servis (tickets + rendez-vous)">
                    <Ticket className="h-3 w-3 text-blue-600" /> {r.clientsServed} client{r.clientsServed > 1 ? "s" : ""}
                  </span>
                  <span className="flex items-center gap-1" title="Note du public">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {r.rating === null ? "Pas d'avis" : `${r.rating}/5 (${r.ratingCount})`}
                  </span>
                  {!compact && (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-3 w-3" /> {r.ticketsServed} ticket(s) · {r.appointmentsServed} RDV
                    </span>
                  )}
                </div>
                {!compact && (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Détail du score : CA {r.scoreDetail.revenue} + clients {r.scoreDetail.clients} + note{" "}
                    {r.scoreDetail.rating}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
        {compact && (
          <Button variant="outline" asChild className="w-full mt-4">
            <Link to="/admin/team?tab=ranking">
              Voir tout le classement <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
