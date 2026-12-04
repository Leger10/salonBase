// Ouvre la caisse à un employé seulement s'il est marqué « caissier »
// (case « Caissier » de sa fiche dans /admin/team). Le serveur applique la
// même règle sur les routes d'encaissement.
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext.jsx";
import { supabase } from "@/lib/supabase";

export default function EmployeeCashierGuard({ children }) {
  const { currentUser } = useAuth();
  const [state, setState] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const profileId = currentUser?.profile?.id;
      const tenantId = currentUser?.profile?.tenant_id;
      if (!profileId || !tenantId) {
        if (!cancelled) setState("denied");
        return;
      }
      const { data } = await supabase
        .from("employees")
        .select("is_cashier, is_active")
        .eq("profile_id", profileId)
        .eq("tenant_id", tenantId)
        .limit(1);
      const employee = Array.isArray(data) ? data[0] : data;
      if (!cancelled) {
        setState(employee?.is_cashier && employee.is_active !== false ? "allowed" : "denied");
      }
    };
    check();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.profile?.id, currentUser?.profile?.tenant_id]);

  if (state === "loading") {
    return (
      <div className="p-8 text-sm text-muted-foreground">Vérification de l'accès à la caisse…</div>
    );
  }
  if (state === "denied") return <Navigate to="/employee/dashboard" replace />;
  return children;
}
