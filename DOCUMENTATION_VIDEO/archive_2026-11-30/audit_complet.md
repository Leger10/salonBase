# Audit complet — BeautyFlow (SalonAfrique.net)

> Phase 1 — audit en lecture seule. Aucun fichier applicatif modifié, aucune donnée touchée, rien déployé.
> Date de l'audit : 30/11/2026 — commit analysé : `96d2104` (branche `main`).
> Méthode : lecture du code source (routes, pages, API, schéma Prisma, layouts). La base MySQL locale (XAMPP) n'était pas démarrée : **aucune capture d'écran n'a encore été réalisée**. Les captures seront faites en phase 2, sur une base locale de démonstration (jamais sur la production).

---

## 1. L'écosystème, tel qu'il est réellement codé

| Niveau | Ce que c'est | Où dans le code |
|---|---|---|
| **SalonAfrique.net** | Nom de domaine. Le front et l'API sont servis par le même domaine (Hostinger), les appels partent en relatif `/api/...`. | `web/.env.example` (commentaire `VITE_API_URL`), `server/index.js` (sert `dist/`) |
| **BeautyFlow** | La plateforme centrale (nom de l'application, PWA « BeautyFlow », logo, couleur `#ec4899`). Page d'accueil `/` qui présente la plateforme et la liste des salons partenaires. | `public/site.webmanifest`, `src/pages/HomePage.jsx`, `GET /api/public/tenants` |
| **Salon partenaire (tenant)** | Chaque salon est un *tenant* (table `tenants`, identifié par un `slug`). Il a sa vitrine, son équipe, ses services, ses produits, ses clients, sa caisse, ses réglages d'accueil et son branding. | `prisma/schema.prisma` → `Tenant`, `TenantSetting`, `TenantHomeSetting` |
| **Vitrine du salon** | Application publique personnalisée : `salonafrique.net/showcase/<slug>` (+ `/services`, `/gallery`, `/team`, `/about`, `/contact`, `/reviews`, `/booking`, `/promotions`). Les couleurs, le logo, le hero et la galerie « cube » viennent des réglages du salon. | `src/pages/TenantShowcase.jsx`, `src/contexts/ActiveTenantContext.jsx` |

**Isolation entre salons (confirmée dans le code)** : toutes les lectures/écritures passent par `POST /api/data/query` (`server/data.js`), qui impose le périmètre *tenant* à partir de la session côté serveur. Un client d'un salon ne voit que les services, produits, promotions et tickets de ce salon. Les tables sensibles (comptes, sessions, influenceurs) sont interdites à cette couche générique.

> Pour la vidéo n°3 (exemple **Kadyshop**) : l'URL sera de la forme `salonafrique.net/showcase/<slug-de-kadyshop>`. Le slug exact est en base, il faudra le confirmer.

---

## 2. Architecture technique

| Couche | Technologie |
|---|---|
| Front | React 18 + Vite 7, React Router 7, Tailwind 3 + shadcn/ui (Radix), Framer Motion, Recharts, lucide-react |
| Back | Node 22+/Express 5 (`server/index.js`, ~40 endpoints) |
| Données | MySQL/MariaDB via Prisma 5 (≈ 55 modèles), migration depuis Supabase terminée côté données (une « shim » imite l'API supabase-js) |
| Auth | Better Auth (sessions), 5 rôles : `super_admin`, `admin`, `employee`, `client`, `influencer` (+ drapeau `is_cashier` sur employé) |
| Médias | Cloudinary (images ≤ 10 Mo, vidéos ≤ 100 Mo) ou disque local |
| Notifications | Push Web Firebase Cloud Messaging + outbox/worker + rappels planifiés (24 h et 1 h) |
| Documents | PDF (jsPDF / @react-pdf : reçus, cartes cadeaux, export file d'attente), Excel (xlsx), CSV |
| Audio | Synthèse vocale navigateur (`speechSynthesis`, voix fr-FR) pour l'appel des tickets + sons mp3 |
| PWA | Manifest + service worker (`public/sw.js`, `firebase-messaging-sw.js`) |
| Hébergement | Hostinger (front + API même domaine) ; un `netlify.toml` existe aussi |

---

## 3. Identité visuelle relevée (à réutiliser dans les vidéos)

- **Logo** : `web/public/web-app-manifest-512x512.png` — silhouette féminine stylisée en « S » avec feuilles, mot « BeautyFlow » (Beauty en violet profond, Flow en magenta), signature **« La gestion intelligente de votre activité beauté »**, pictos *Rendez-vous en ligne · Clients · Encaissement · Spa & soins · Ongles · Pilotage* et la ligne *Salons • Barbershops • Instituts • Spas • À domicile*.
- **Couleur primaire** : rose `#ec4899` (HSL 330 81 % 60 %) — `theme_color` de la PWA.
- **Accent** : doré `hsl(40 80% 48%)` ≈ `#DD9A18`.
- **Violet profond du logo** : ≈ `#2E1A5C` (à échantillonner précisément sur le PNG en phase 2), dégradé violet → magenta.
- **Fonds** : clair `hsl(220 15% 96%)` ; sombre `hsl(220 25% 10%)` (l'app a un mode sombre).
- **Typographies** : *Outfit* (titres, 300–800) et *Plus Jakarta Sans* (texte).
- **Rayon** : `1rem` (cartes très arrondies), icônes lucide.
- Chaque salon peut surcharger couleurs, logo, hero et galerie de couverture (onglet « Branding » des réglages).

---

## 4. Fonctionnalités : ce qui est réellement opérationnel

Légende : ✅ implémenté et branché · ⚠️ partiel / manuel · ❌ non fonctionnel ou page « en construction »

### Plateforme / public
- ✅ Accueil BeautyFlow avec liste des salons partenaires, galerie de couverture en cube 3D, SEO.
- ✅ Vitrine personnalisée par salon (services, équipe, avis, galerie, publications, infos pratiques, promotions).
- ✅ Prise de ticket en ligne depuis la vitrine + suivi « Mes tickets » + page file d'attente publique `/tickets` (rafraîchissement automatique).
- ✅ Réservation en ligne en étapes (salon → service → date/créneau → coordonnées → récapitulatif) + page de confirmation et recherche « Mes rendez-vous ».
- ✅ Écran d'affichage public de la file (`/public-display/:tenantId`) pour une TV en salle d'attente, avec appel vocal.
- ✅ Carte cadeau créée par un client sur la page publique du salon (aperçu, PDF, partage WhatsApp, lien), puis validation par le salon.
- ✅ Notation d'un employé (`/rate-employee/:id`) et avis.
- ✅ Boutique / galerie produits avec panier, commande et code promo (commande payée ensuite en caisse).
- ⚠️ Page Contact : formulaire enregistré en base (messages lus dans « Support » côté salon, réponse via WhatsApp).
- ❌ Chat IA flottant (accueil, contact, espace client) : appelle `functions.invoke('ai-chat')`, non migré → renvoie une erreur. **Ne pas montrer.**
- ❌ Liens du menu visiteur `/tenants` et `/gift-cards` : routes inexistantes.

### Espace salon (admin)
- ✅ Tableau de bord : clients, revenus, RDV à venir, note moyenne, courbe des revenus, meilleurs employés, derniers RDV, bouton « Partager mon salon » (QR code + WhatsApp, Facebook…).
- ✅ Rendez-vous : liste + calendrier, création, changement de statut, filtres.
- ✅ File d'attente : appeler / démarrer / terminer un ticket, assignation à un employé, annonce vocale, export Excel/PDF, réinitialisation de la file, archivage.
- ✅ Clients : liste, recherche, export Excel, fiche détaillée (historique des visites, tickets, achats, notes internes, fidélité, cartes cadeaux), création.
- ✅ Équipe : ajout de membres (création du compte), actifs/inactifs, caissiers, classement, avis par employé, archivage.
- ✅ Services et catégories (actifs/inactifs, prix, durée, images).
- ✅ Produits & stock : inventaire, prix achat/vente, quantité, statistiques par catégorie, badges « stock bas » / « rupture ».
- ✅ Caisse : encaisser une prestation terminée (ticket), un RDV, une commande, vendre des produits, calcul de la monnaie, 5 moyens de paiement, reçu PDF, remboursement, CA par employé, historique + export Excel.
- ✅ Cartes cadeaux : création, statuts (en attente → payée → validée → livrée → utilisée / annulée / expirée), paiement en caisse, PDF, WhatsApp, vue grille/tableau.
- ✅ Fidélité : règles d'accumulation, paliers, récompenses, ajustement manuel des points.
- ✅ Promotions / codes promo.
- ✅ Analytique : CA, services les plus demandés, heures de pointe, statuts RDV, performance par employé, meilleurs clients, moyens de paiement, export CSV.
- ✅ Publications (annonces visibles sur la vitrine), Matériel/équipement, Multi-établissement (succursales), Réglages de réservation.
- ✅ Personnalisation de la vitrine : Hero, Stats, Fonctionnalités, Produits, CTA, Footer, Branding (avec aperçu).
- ✅ Abonnement du salon : demande puis **validation manuelle** par le super admin ; accès bloqué si expiré (`SubscriptionGuard`).
  - **Offre commerciale officielle (validée par le porteur du projet, 30/11/2026) : 5 000 F/mois au mois, ou 50 000 F/an (2 mois offerts).** C'est cette offre que les vidéos annoncent.
  - ⚠️ Écart avec le code : `server/subscription-plans.js` définit encore 4 formules (Petit Salon 2 500, Salon Moyen 7 500, Grand Salon 15 000, Salon Plus 30 000 FCFA/mois, avec des durées de 1, 3, 6 et 12 mois). Tant que ce n'est pas aligné, la page `/admin/subscription` ne doit pas être filmée.
- ⚠️ Marketing : campagnes enregistrées, l'envoi ouvre la messagerie de l'appareil (`mailto:`) — pas de passerelle email/SMS.
- ❌ Pages « en construction » : `appointments/new`, `appointments/:id`, `team/new`, `team/:id`, `categories`, `reviews`, `transactions`.
- ⚠️ Liens de menu incohérents : « Matériel » pointe vers `/admin/products`, « Service à domicile » vers `/admin/appointments`.

### Espace employé
- ✅ Tableau de bord à onglets (Vue, Avis, RDV, Tickets, Caisse si caissier) : top 5 du mois, classement, revenus par mois, clients fidèles, services demandés.
- ✅ Mes tickets (file personnelle), Mon planning (jour/semaine), Mes clients, Mon profil.
- ❌ « Mes rendez-vous », « Disponibilités », « Mes évaluations », « Mes commissions » : pages en construction.

### Espace client
- ✅ Tableau de bord (prochains RDV, visites, points fidélité, dépenses, offres), Mes rendez-vous (filtres + annulation), Fidélité & récompenses, Profil, Promotions.
- ❌ Historique, Factures, Favoris, Détail RDV : pages en construction.

### Super admin (plateforme)
- ✅ Vue d'ensemble, analytique système, salons (création, détail, activation), administrateurs, utilisateurs, abonnements (plans, paiements, validation), réinitialisation de mots de passe, services/produits globaux, promotions/marketing globaux, paramètres globaux (branding plateforme, galerie), logs, support, notifications, rapports PDF.
- ✅ Partenariat & revenus (CA abonnements, 20 % charges, partage 50/50) et Influenceurs (commissions, retraits, portail `/influencer`). **Interne — à ne pas montrer dans les vidéos commerciales.**

### Paiements
- ⚠️ **Aucun paiement en ligne n'est branché.** Wave, Orange Money, Moov Money, carte et espèces sont des **moyens de paiement enregistrés en caisse** (le serveur valide la liste). Les clés Stripe/Wave/Orange dans les réglages super admin ne sont que de la configuration ; `PaymentIntegrationPage` n'est pas routée.
- Conséquence vidéo : parler d'« encaissement multi-moyens (espèces, carte, Wave, Orange Money, Moov Money) », **jamais** de « paiement en ligne ».

### Notifications
- ✅ Push Web (FCM) : RDV confirmé / reprogrammé / horaire modifié / annulé, nouveau RDV et nouveau ticket côté salon, « c'est bientôt votre tour » (ticket suivant), rappels 24 h et 1 h. Fuseau `Africa/Porto-Novo`.
- ✅ Cloche de notifications in-app, sons (ticket, succès, erreur), annonce vocale.
- ⚠️ Temps réel (websockets) non migré : les écrans publics se rafraîchissent par intervalle, les écrans admin via « Actualiser ».

---

## 5. Points de vigilance (hors périmètre de cette phase, à titre informatif)

1. 17 fichiers de pages ne sont routés nulle part (ex. `ClientsPage`, `SettingsPage`, `SalonSettingsPage`, `PaymentIntegrationPage`, `AdminNewsPage`…). Code mort ou en attente.
2. Seuil « stock bas » codé en dur à 5 unités ; la colonne `minStockAlert` du produit n'est pas utilisée.
3. Nombreux `console.log` de debug dans `ProtectedRoute` (rôle et id utilisateur dans la console).
4. `.env.example` propose `AUTH_DEFAULT_PASSWORD="00000000"` pour les comptes auto-provisionnés : à changer en production.
5. Le SEO global référence `https://beautyflow.com/` comme URL canonique alors que le domaine est salonafrique.net.

Aucun de ces points n'a été corrigé : la consigne était de ne rien modifier.
