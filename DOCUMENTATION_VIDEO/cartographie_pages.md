# Cartographie des pages — BeautyFlow (SalonAfrique.net)

> Mise à jour du 01/12/2026 pour les tutoriels clients. Les pages **utilisées par les 4 tutoriels** sont marquées 🎬. Version précédente : `archive_2026-11-30/`.

Source : `web/src/App.jsx` (routes) et `web/src/layouts/DashboardLayout.jsx` (menus).
Statut : ✅ opérationnelle · ⚠️ partielle · 🚧 page « en construction » (`PlaceholderPage`) · ↪ redirection

---

## A. Plateforme BeautyFlow (public, sans compte)

| Route | Page (fichier) | Rôle | Statut |
|---|---|---|---|
| `/` 🎬 | `HomePage` | Accueil SalonAfrique.net / BeautyFlow : hero, galerie cube, **liste « Nos salons partenaires »** (pas de champ de recherche ; tri alphabétique ; bouton « Voir tous les salons » → `/services` ⚠️) | ✅ |
| `/services` | `ServicesPage` | Catalogue de services | ✅ |
| `/gallery` | `GalleryPage` | Galerie / boutique produits avec panier et code promo | ✅ |
| `/team` | `TeamPage` | Équipe | ✅ |
| `/reviews` | `ReviewsPage` | Avis | ✅ |
| `/about` | `AboutPage` | À propos | ✅ |
| `/contact` | `ContactPage` | Formulaire de contact | ✅ (chat IA ❌) |
| `/pricing` | `PricingPage` | Tarifs | ✅ |
| `/promotions` | `PromotionsPage` | Promotions & offres | ✅ |
| `/privacy`, `/terms`, `/conditions-utilisation`, `/cookies` | `LegalPage` | Mentions légales | ✅ |
| `/plans` | `PlansPage` | Formules d'abonnement | ✅ |
| `/tickets` | `TicketQueuePage` | Suivi public de la file d'attente, annulation de son ticket | ✅ |
| `/booking`, `/booking/tenant/:slug` 🎬 | `BookingPage` | Réservation en 5 étapes (⚠️ double toucher nécessaire à l'étape service) | ✅ |
| `/booking/success` 🎬 | `BookingSuccessPage` | « Réservation confirmée ! » + « Mes rendez-vous » | ✅ |
| `/public-display`, `/public-display/:tenantId` | `PublicDisplayPage` | Écran TV de salle d'attente, appel vocal | ✅ |
| `/rate-employee/:employeeId` | `RateEmployeePage` | Noter un employé | ✅ |
| `/tenants`, `/gift-cards` (menu visiteur) | — | Liens du menu sans route | ❌ |

## B. Vitrine personnalisée d'un salon (application du salon)

| Route | Page | Contenu | Statut |
|---|---|---|---|
| `/showcase/:slug` 🎬 | `TenantShowcase` | Accueil du salon (hero, cube, onglets Services / Équipe / Avis / Galerie, publications, infos pratiques), **prendre un ticket**, « Mes tickets », « Mes rendez-vous », noter un employé | ✅ |
| `/showcase/:slug/services` | `ServicesPage` | Services du salon uniquement | ✅ |
| `/showcase/:slug/gallery` 🎬 | `GalleryPage` | « Galerie – <salon> » : produits, détail, panier, code promo, commande, reçu (⚠️ historique « Mes commandes » sans bouton) | ✅ |
| `/showcase/:slug/team` | `TeamPage` | Équipe du salon | ✅ |
| `/showcase/:slug/about`, `/contact`, `/reviews` | idem | Pages du salon | ✅ |
| `/showcase/:slug/booking` | `BookingPage` | Réservation pour ce salon | ✅ |
| `/showcase/:slug/promotions` | `PromotionsPage` | Promotions du salon | ✅ |
| `/gift-cards/tenant/:slug` 🎬 | `GiftCardPublic` | Composer une carte cadeau (montant, occasion, destinataire, message), aperçu, PDF/WhatsApp, « Mes cartes » | ✅ |

## C. Authentification

| Route | Page | Statut |
|---|---|---|
| `/auth/login` (`/login` ↪) | `LoginPage` | ✅ |
| `/auth/signup` (`/register` ↪) | `SignupPage` | ✅ |
| `/auth/forgot-password` | `ForgotPasswordPage` (demande traitée par le super admin) | ✅ |
| `/auth/reset-password`, `/auth/change-password` | Réinitialisation / changement forcé | ✅ |
| `/dashboard` | Redirection selon le rôle | ↪ |
| `/subscriptions` | `SubscriptionsPage` (compte connecté) | ✅ |

## D. Espace salon — `/admin/*` (rôle `admin`, protégé par l'abonnement)

| Route | Page | Fonction | Statut |
|---|---|---|---|
| `dashboard` | `AdminDashboard` | KPIs, revenus, meilleurs employés, derniers RDV, partage du salon (QR) | ✅ |
| `features` | `AdminHomeFeatures` | Toutes les fonctionnalités (grille) | ✅ |
| `appointments` | `AdminAppointmentsPage` | Liste + calendrier, création, statuts | ✅ |
| `appointments/new`, `appointments/:id` | — | | 🚧 |
| `tickets` | `AdminTicketQueuePage` | File d'attente : appeler, démarrer, terminer, annonce vocale, exports | ✅ |
| `clients`, `clients/new`, `clients/:id` | `AdminClientsPage`, `NewClientPage`, `ClientDetailPage` | Base clients, fiche 360° | ✅ |
| `team` | `TeamManagement` | Équipe, caissiers, classement, avis | ✅ |
| `team/new`, `team/:id` | — | | 🚧 |
| `services` | `AdminServiceManagement` | Services et catégories | ✅ |
| `categories` | — | | 🚧 |
| `products`, `products/new`, `products/:id/edit` | `ProductsPage`, `AdminProductFormPage` | Produits & stock | ✅ |
| `cashier` | `CashierPage` | Caisse complète | ✅ |
| `payments` | `AdminPaymentsPage` | Historique des abonnements payés | ✅ |
| `transactions` | — | | 🚧 |
| `gift-cards` | `GiftCards` | Cartes cadeaux | ✅ |
| `loyalty` | `AdminLoyaltyPage` | Programme de fidélité | ✅ |
| `promotions` | `AdminPromotionsPage` | Codes promo | ✅ |
| `marketing`, `sms-templates` | `MarketingPage`, `SMSTemplatesPage` | Campagnes (envoi via messagerie de l'appareil) | ⚠️ |
| `plannings` | `AdminPlanningsPage` | Publications de la vitrine | ✅ |
| `booking-settings` | `AdminBookingSettingsPage` | Réglages de réservation en ligne | ✅ |
| `branches` | `AdminBranchesPage` | Multi-établissement | ✅ |
| `equipment` | `AdminEquipmentPage` | Matériel (menu pointe à tort vers `products`) | ✅ |
| `analytics` | `AnalyticsPage` | Analytique & rapports, export CSV | ✅ |
| `settings` | `AdminSettingsPage` | Personnalisation vitrine (Hero, Stats, Features, Produits, CTA, Footer, Branding) | ✅ |
| `subscription` | `AdminSubscription` | Choix / renouvellement de formule | ✅ |
| `support` | `AdminSupportPage` | Messages reçus, réponse WhatsApp | ✅ |
| `reviews` | — | | 🚧 |
| `/admin/subscription/success` | `SubscriptionRequestSuccess` | Confirmation de demande | ✅ |

## E. Espace employé — `/employee/*`

| Route | Page | Statut |
|---|---|---|
| `dashboard` | `EmployeeDashboard` (onglets Vue / Avis / RDV / Tickets / Caisse) | ✅ |
| `tickets` | `EmployeeTicketQueuePage` | ✅ |
| `schedule` | `EmployeeSchedulePage` (jour / semaine) | ✅ |
| `clients` | `EmployeeClientsPage` | ✅ |
| `profile` | `EmployeeProfilePage` | ✅ |
| `appointments`, `availability`, `reviews`, `commissions` | — | 🚧 |

## F. Espace client — `/client/*`

| Route | Page | Statut |
|---|---|---|
| `dashboard` | `ClientDashboard` | ✅ (chat IA ❌) |
| `book`, `appointments` | `ClientBookingsPage` (filtres, annulation) | ✅ |
| `loyalty` | `LoyaltyPage` | ✅ |
| `promotions` | `PromotionsPage` | ✅ |
| `profile` | `ClientProfilePage` | ✅ |
| `appointments/:id`, `history`, `invoices`, `favorites` | — | 🚧 |

## G. Super admin — `/super-admin/*` (plateforme BeautyFlow)

`dashboard`, `analytics`, `tenants` (+ `new`, `:id`), `admins` (+ `new`, `:id`), `password-resets`, `users` (+ `:id`), `subscriptions` (+ `:id`, `plans`, `payments`, `validation`), `services`, `products`, `promotions`, `marketing`, `settings`, `logs`, `support`, `notifications`, `reports`, `partnership` (+ `contract`), `influencers` — tous ✅.

## H. Influenceur

`/influencer` → `InfluencerPortalPage` (salons inscrits, commissions, demande de retrait) ✅ — interne.

## I. Fichiers de pages non routés (code mort ou en attente)

`AdminEmployeesPage`, `AdminNewsPage`, `AdminSubscriptionsPage`, `AppointmentDetailsPage`, `ClientsPage`, `EmailTemplatesPage`, `NewsDetailPage`, `NewsListPage`, `PaymentIntegrationPage`, `ProductDetailPage`, `RegisterPage`, `SalonSettingsPage`, `SettingsPage`, `SuperAdminSalonsPage`, `SuperAdminUsersPage`, `admin/AdminHomePage`, `admin/EmployeeCreationSuccess`.

## J. API (Express — `web/server`)

| Domaine | Endpoints |
|---|---|
| Santé / session | `GET /api/health`, `GET /api/me`, `PATCH /api/me/profile`, `/api/auth/*` (Better Auth) |
| Mots de passe | `POST /api/password-reset-request`, `POST /api/account/change-password`, `GET/POST /api/super-admin/password-reset-requests[/:id]` |
| Public | `GET /api/public/tenants`, `GET /api/public/tenants/:slug`, `GET /api/services`, `GET /api/tickets/next-number` |
| Salon | `GET/POST/PATCH /api/admin/branches`, `GET /api/admin/subscription/status`, `PATCH /api/admin/employees/:id[/lifecycle]`, `GET /api/admin/cashier/summary`, `POST /api/admin/tickets/:id/payment`, `POST/DELETE /api/admin/users` |
| Données génériques | `POST /api/data/query` (lecture/écriture filtrées par tenant et rôle) |
| Médias | `GET /api/storage/limits`, `POST /api/storage/upload`, `POST /api/storage/remove` |
| Push | `GET /api/push/config`, `GET/POST/DELETE /api/push/devices`, `POST /api/push/cron` |
| Partenariat / influenceurs | `GET /api/super-admin/partnership`, `/api/influencers/me[/withdrawals]`, `/api/super-admin/influencers[/:id]`, `/api/super-admin/withdrawals[/:id]`, `PATCH /api/super-admin/tenants/:id/referral` |


## K. Fenêtres (modales) de l'application d'un salon utilisées par les tutoriels

| Fenêtre | Déclencheur | Contenu |
|---|---|---|
| « Prendre un ticket » 🎬 | Bouton « Prendre ticket » d'une prestation | Nom (obligatoire), téléphone, quartier, récapitulatif, « Prendre le ticket » → « Ticket pris ! » |
| « Mes tickets » 🎬 | Bouton « Mes tickets » (en-tête et bloc infos) | Recherche par nom, statut, position dans la file, filtres |
| « Mes rendez-vous » 🎬 | Bouton « Mes rendez-vous » | Recherche par nom ou e-mail (mémorisé sur l'appareil après une réservation) |
| Détail produit 🎬 | Toucher l'image d'un produit (galerie) | Photo, catégorie, prix, description |
| Panier « Votre commande » 🎬 | Icône panier flottante | Quantités, code promo, nom, téléphone, « Valider ma commande » |
| « Reçu de commande » 🎬 | Après « Valider ma commande » | N° RCP, articles, total |

## L. Routes appelées mais inexistantes

| Lien | Origine | Effet |
|---|---|---|
| `/tenants`, `/gift-cards` | Menu visiteur | Page introuvable |
| `/mon-ticket` | Notification push « C'est bientôt votre tour » | Page introuvable |
