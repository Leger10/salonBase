// /src/pages/SuperAdminSystemAdsPage.jsx
//
// Pubs système : vidéos (ou images) de la plateforme, gérées par le super
// admin. Elles passent automatiquement :
//   - sur l'écran public de chaque salon réglé sur « Pub système » ;
//   - sur l'écran public général (visiteur qui n'a pas choisi de salon).
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { Switch } from "@/components/ui/switch.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { toast } from "sonner";
import {
  Tv,
  Upload,
  Loader2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Video,
  ImageIcon,
  ExternalLink,
  RefreshCw,
  Store,
} from "lucide-react";
import { validateFile, isVideoFile } from "@/utils/uploadLimits.js";

const VIDEO_URL_RE = /\.(mp4|webm|ogg|mov|m4v)(\?|$)|youtube\.com|youtu\.be|\/video\/upload\//i;

function MediaPreview({ ad }) {
  if (ad.media_type === "video") {
    if (/youtube\.com|youtu\.be/i.test(ad.media_url)) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white text-xs gap-1">
          <Video className="h-4 w-4" /> YouTube
        </div>
      );
    }
    return (
      <video
        src={ad.media_url}
        className="w-full h-full object-contain bg-black"
        muted
        playsInline
        preload="metadata"
        controls
      />
    );
  }
  return <img src={ad.media_url} alt={ad.title} className="w-full h-full object-contain bg-gray-100" />;
}

export default function SuperAdminSystemAdsPage() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [systemSalons, setSystemSalons] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState("video");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("system_ads")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      setAds(data || []);

      const { data: salons } = await supabase
        .from("tenants")
        .select("id")
        .eq("display_ad_source", "system");
      setSystemSalons(salons ? salons.length : null);
    } catch (error) {
      console.error("Pubs système :", error);
      toast.error("Impossible de charger les pubs système");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const check = validateFile(file, "auto");
    if (!check.ok) {
      toast.error(check.message);
      return;
    }
    setUploading(true);
    try {
      const ext = (file.name.split(".").pop() || "mp4").toLowerCase();
      const path = `system-ads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from("system-ads").upload(path, file, { upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from("system-ads").getPublicUrl(path);
      setMediaUrl(data.publicUrl);
      setMediaType(isVideoFile(file) ? "video" : "image");
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      toast.success(isVideoFile(file) ? "Vidéo envoyée" : "Image envoyée");
    } catch (error) {
      console.error("Envoi pub système :", error);
      toast.error("Impossible d'envoyer le fichier");
    } finally {
      setUploading(false);
    }
  };

  const handleUrlChange = (value) => {
    setMediaUrl(value);
    if (value) setMediaType(VIDEO_URL_RE.test(value) ? "video" : "image");
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Donnez un titre à la pub");
      return;
    }
    if (!mediaUrl.trim()) {
      toast.error("Ajoutez une vidéo ou une image");
      return;
    }
    setSaving(true);
    try {
      const nextOrder = ads.reduce((max, ad) => Math.max(max, ad.display_order ?? 0), 0) + 1;
      const { error } = await supabase.from("system_ads").insert({
        title: title.trim(),
        description: description.trim() || null,
        media_url: mediaUrl.trim(),
        media_type: mediaType,
        is_active: true,
        display_order: nextOrder,
      });
      if (error) throw error;
      toast.success("Pub ajoutée : elle passe sur les écrans en « Pub système »");
      setTitle("");
      setDescription("");
      setMediaUrl("");
      setMediaType("video");
      load();
    } catch (error) {
      console.error("Ajout pub système :", error);
      toast.error("Impossible d'ajouter la pub");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (ad) => {
    setBusyId(ad.id);
    try {
      const { error } = await supabase
        .from("system_ads")
        .update({ is_active: !ad.is_active, updated_at: new Date().toISOString() })
        .eq("id", ad.id);
      if (error) throw error;
      setAds((prev) => prev.map((a) => (a.id === ad.id ? { ...a, is_active: !ad.is_active } : a)));
      toast.success(ad.is_active ? "Pub mise en pause" : "Pub diffusée");
    } catch (error) {
      console.error(error);
      toast.error("Modification impossible");
    } finally {
      setBusyId(null);
    }
  };

  // Échange la position de deux pubs voisines
  const move = async (index, direction) => {
    const other = index + direction;
    if (other < 0 || other >= ads.length) return;
    const reordered = [...ads];
    [reordered[index], reordered[other]] = [reordered[other], reordered[index]];
    const withOrder = reordered.map((ad, i) => ({ ...ad, display_order: i + 1 }));
    setAds(withOrder);
    try {
      await Promise.all(
        [withOrder[index], withOrder[other]].map((ad) =>
          supabase.from("system_ads").update({ display_order: ad.display_order }).eq("id", ad.id)
        )
      );
    } catch (error) {
      console.error(error);
      toast.error("Ordre non enregistré");
      load();
    }
  };

  const remove = async (ad) => {
    if (!window.confirm(`Supprimer la pub « ${ad.title} » ? Elle ne passera plus sur les écrans.`)) return;
    setBusyId(ad.id);
    try {
      const { error } = await supabase.from("system_ads").delete().eq("id", ad.id);
      if (error) throw error;
      setAds((prev) => prev.filter((a) => a.id !== ad.id));
      toast.success("Pub supprimée");
    } catch (error) {
      console.error(error);
      toast.error("Suppression impossible");
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = ads.filter((a) => a.is_active).length;

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Tv className="h-6 w-6 text-pink-600" /> Pubs système
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Vos vidéos passent automatiquement sur l'écran public des salons réglés sur
            « Pub système », et sur l'écran public général.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-1 ${loading ? "animate-spin" : ""}`} /> Actualiser
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href="/public-display" target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4 mr-1" /> Voir l'écran public
            </a>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Video className="h-8 w-8 text-pink-600" />
            <div>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-xs text-muted-foreground">pub(s) diffusée(s) sur {ads.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Store className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-2xl font-bold">{systemSalons ?? "—"}</p>
              <p className="text-xs text-muted-foreground">salon(s) en « Pub système »</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ajouter une pub</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ad-title">Titre</Label>
                <Input
                  id="ad-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex. Découvrez BeautyFlow"
                  maxLength={255}
                />
              </div>
              <div className="space-y-2">
                <Label>Vidéo ou image</Label>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="outline" size="sm" disabled={uploading} asChild>
                    <label className="cursor-pointer">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4 mr-1" />
                      )}
                      {uploading ? "Envoi…" : "Choisir un fichier"}
                      <input
                        type="file"
                        accept="video/*,image/*"
                        className="hidden"
                        onChange={handleFile}
                        disabled={uploading}
                      />
                    </label>
                  </Button>
                  <span className="text-xs text-muted-foreground">Vidéo 100 Mo max, image 10 Mo max</span>
                </div>
                <Input
                  value={mediaUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="… ou collez un lien (YouTube, .mp4, image)"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ad-desc">Texte sous la pub (facultatif)</Label>
              <Textarea
                id="ad-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Ex. Gérez votre salon depuis votre téléphone"
              />
            </div>
            {mediaUrl && (
              <div className="w-full max-w-md aspect-video rounded-lg overflow-hidden border">
                <MediaPreview ad={{ media_url: mediaUrl, media_type: mediaType, title }} />
              </div>
            )}
            <Button type="submit" disabled={saving || uploading}>
              {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
              Ajouter la pub
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pubs ({ads.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : ads.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">
              Aucune pub pour l'instant. Ajoutez une vidéo ci-dessus.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {ads.map((ad, index) => (
                <div
                  key={ad.id}
                  className={`rounded-xl border overflow-hidden flex flex-col ${ad.is_active ? "" : "opacity-60"}`}
                >
                  <div className="aspect-video">
                    <MediaPreview ad={ad} />
                  </div>
                  <div className="p-3 space-y-2 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold line-clamp-2">
                        {index + 1}. {ad.title}
                      </p>
                      <Badge variant="secondary" className="shrink-0 gap-1">
                        {ad.media_type === "video" ? <Video className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                        {ad.media_type === "video" ? "Vidéo" : "Image"}
                      </Badge>
                    </div>
                    {ad.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{ad.description}</p>
                    )}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <label className="flex items-center gap-2 text-sm">
                        <Switch
                          checked={!!ad.is_active}
                          onCheckedChange={() => toggleActive(ad)}
                          disabled={busyId === ad.id}
                        />
                        {ad.is_active ? "Diffusée" : "En pause"}
                      </label>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => move(index, -1)}
                          disabled={index === 0}
                          aria-label="Monter"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => move(index, 1)}
                          disabled={index === ads.length - 1}
                          aria-label="Descendre"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => remove(ad)}
                          disabled={busyId === ad.id}
                          aria-label="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
