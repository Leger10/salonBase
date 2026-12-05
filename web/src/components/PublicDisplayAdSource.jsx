// /src/components/PublicDisplayAdSource.jsx
//
// Bouton « Pub salon / Pub système » : choisit ce que diffuse l'écran public
// (la télé) du salon.
//   - Pub salon   : les produits et les vidéos/publications du salon ;
//   - Pub système : les pubs de la plateforme, gérées par le super admin.
// La télé relit ce choix toutes les 15 s : pas besoin de la recharger.
import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext.jsx";
import { getActiveTenantId } from "@/lib/api.js";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { toast } from "sonner";
import { Tv, Store, Megaphone, Loader2, ExternalLink, Copy } from "lucide-react";

const OPTIONS = [
  { value: "salon", label: "Pub salon", hint: "vos produits et vos vidéos", icon: Store },
  { value: "system", label: "Pub système", hint: "les pubs BeautyFlow", icon: Megaphone },
];

function useTenantId() {
  const { currentUser } = useAuth();
  return getActiveTenantId() || currentUser?.profile?.tenant_id || null;
}

function useAdSource(tenantId) {
  const [source, setSource] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!tenantId) return;
    let cancelled = false;
    supabase
      .from("tenants")
      .select("id, display_ad_source")
      .eq("id", tenantId)
      .single()
      .then(({ data }) => {
        if (!cancelled && data) setSource(data.display_ad_source === "system" ? "system" : "salon");
      });
    return () => {
      cancelled = true;
    };
  }, [tenantId]);

  const change = async (value) => {
    if (!tenantId || value === source || saving) return;
    const previous = source;
    setSource(value);
    setSaving(true);
    try {
      const { error } = await supabase
        .from("tenants")
        .update({ display_ad_source: value, updated_at: new Date().toISOString() })
        .eq("id", tenantId);
      if (error) throw error;
      toast.success(
        value === "system"
          ? "📺 Écran public : les pubs système sont diffusées"
          : "📺 Écran public : vos produits et vidéos sont diffusés"
      );
    } catch (error) {
      console.error("Source des pubs :", error);
      setSource(previous);
      toast.error("Impossible de changer la diffusion");
    } finally {
      setSaving(false);
    }
  };

  return { source, saving, change };
}

function SourceToggle({ source, saving, change, compact = false }) {
  return (
    <div
      role="radiogroup"
      aria-label="Diffusion de l'écran public"
      className="inline-flex rounded-xl border bg-muted/40 p-1 gap-1"
    >
      {OPTIONS.map((opt) => {
        const active = source === opt.value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={saving || source === null}
            onClick={() => change(opt.value)}
            className={`flex items-center gap-1.5 rounded-lg font-medium transition-all ${
              compact ? "px-2.5 py-1 text-xs" : "px-3 py-2 text-sm"
            } ${
              active
                ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow"
                : "text-muted-foreground hover:bg-background"
            }`}
          >
            {saving && active ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Icon className="h-3.5 w-3.5" />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/** Version compacte, à côté du bouton « Écran public ». */
export function PublicDisplayAdSourceToggle() {
  const tenantId = useTenantId();
  const state = useAdSource(tenantId);
  if (!tenantId) return null;
  return <SourceToggle {...state} compact />;
}

/** Carte complète (tableau de bord) : choix + lien de la télé. */
export default function PublicDisplayAdSourceCard() {
  const tenantId = useTenantId();
  const state = useAdSource(tenantId);
  if (!tenantId) return null;

  const tvUrl = `${window.location.origin}/public-display/${tenantId}`;
  const current = OPTIONS.find((o) => o.value === state.source);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(tvUrl);
      toast.success("Lien de la télé copié");
    } catch {
      toast.error("Copie impossible : " + tvUrl);
    }
  };

  return (
    <Card className="border-none shadow-sm">
      <CardContent className="p-4 flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-pink-100 text-pink-600">
            <Tv className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">Écran public (télé du salon)</p>
            <p className="text-sm text-muted-foreground">
              {current ? `Diffuse actuellement : ${current.hint}.` : "Chargement…"} Les
              tickets appelés restent toujours affichés.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SourceToggle {...state} />
          <Button variant="outline" size="sm" asChild>
            <a href={tvUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4 mr-1" /> Ouvrir l'écran
            </a>
          </Button>
          <Button variant="ghost" size="sm" onClick={copyLink}>
            <Copy className="h-4 w-4 mr-1" /> Lien de la télé
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
