# Parcours utilisateurs

Chaque parcours est vérifié dans le code (pages et endpoints cités). Ce sont les « scénarios réels » sur lesquels s'appuieront les vidéos.

---

## P1 — Découverte : du navigateur à la vitrine d'un salon
1. Le visiteur tape **salonafrique.net** → page d'accueil **BeautyFlow** (`/`, `HomePage`).
2. Il voit le hero, la galerie cube et la liste des salons partenaires (`GET /api/public/tenants`).
3. Il clique sur un salon → **vitrine** `/showcase/<slug>` (`TenantShowcase`) aux couleurs du salon.
4. Il navigue dans les onglets Services / Équipe / Avis / Galerie. Il ne voit que ce salon.

## P2 — Ticket sans rendez-vous (walk-in)
1. Sur la vitrine, bouton **« Prendre un ticket »** → choix du service, nom, téléphone (`handleTakeTicket`).
2. Numéro attribué (`GET /api/tickets/next-number`) → modal **« Ticket pris ! »**.
3. Le salon reçoit une notification push « nouveau ticket » (`ticket_created_salon`).
4. Le client suit sa position dans « Mes tickets » ou sur `/tickets` (rafraîchissement auto).
5. À l'accueil du salon, l'admin (ou l'employé) **appelle** le ticket → statut `called`, **annonce vocale** fr-FR, affichage sur l'écran TV `/public-display/<id>`.
6. Le client suivant reçoit « c'est bientôt votre tour » (`ticket_next`).
7. **Démarrer** (`in_progress`) → **Terminer** (`completed`).
8. Le ticket terminé apparaît dans la caisse « Prestations terminées à encaisser » → P5.

## P3 — Réservation en ligne
1. Vitrine → **Réserver** (`/showcase/<slug>/booking`).
2. Étapes : Votre salon → Choisissez un service → Date et heure (créneaux disponibles) → Vos coordonnées → Récapitulatif → **Vérifier la réservation**.
3. Page **« Réservation confirmée ! »** (`/booking/success`).
4. Push au salon (`appointment_created_salon`).
5. L'admin confirme dans **Rendez-vous** → push client `appointment_confirmed`.
6. Rappels push automatiques 24 h et 1 h avant.
7. En cas de changement d'horaire / annulation → push « reprogrammé » / « annulé ».
8. Le jour J : RDV terminé → encaissement (P5).

## P4 — Espace client connecté
1. `/auth/signup` ou `/auth/login` → redirection `/client/dashboard`.
2. Prochain RDV, points de fidélité, dépenses, offres.
3. **Mes rendez-vous** : filtrer, annuler.
4. **Fidélité** : récompenses disponibles, historique des points.

## P5 — Encaissement (caisse)
1. Admin ou employé caissier → **Caisse** (`/admin/cashier` ou onglet Caisse de l'employé).
2. Choisir : prestation terminée / RDV / commande / vente de produits.
3. Sélectionner le moyen de paiement : **Espèces, Carte, Wave, Orange Money, Moov Money**.
4. Saisir le montant reçu → **monnaie calculée** automatiquement (le serveur refuse un montant insuffisant).
5. Code promo / remise éventuels.
6. **Valider l'encaissement** → numéro de reçu, **reçu PDF**.
7. Le CA du jour et le CA par employé se mettent à jour ; historique exportable en Excel.
8. Si besoin : **Effectuer un remboursement**.

## P6 — Carte cadeau
**Côté client** (`/gift-cards/tenant/<slug>`)
1. « Créer votre carte cadeau » : montant, destinataire, occasion, message, moyen de paiement.
2. Aperçu en direct aux couleurs du salon → création (statut ⏳ en attente).
3. Télécharger le PDF, partager sur WhatsApp, copier le lien, suivre « Mes cartes ».

**Côté salon** (`/admin/gift-cards`)
4. La demande apparaît → **Paiement à la caisse** (montant reçu, monnaie) → ✅ Payée.
5. 🎉 Validée → 📦 Livrée (PDF / WhatsApp) → 🎁 Utilisée lors de la prestation.
6. Annuler / réactiver ; vue grille ou tableau.

## P7 — Gestion client (CRM)
1. **Clients** → recherche → fiche.
2. Onglets : Historique des visites · Tickets · Achats · Notes internes · Fidélité ; bloc Cartes cadeaux.
3. Modifier, ajuster les points (Fidélité admin), exporter la base en Excel.
4. Relancer via Marketing (⚠️ ouverture de la messagerie).

## P8 — Produits & stock
1. **Produits** → Ajouter (nom, référence, catégorie, prix d'achat / vente, quantité, unité, fournisseur, image).
2. Inventaire avec badges **Stock bas** / **Rupture** et statistiques par catégorie.
3. Vente en caisse → le stock est décrémenté automatiquement ; la vente est bloquée si le stock est insuffisant (« Stock insuffisant. Disponible : N »).
4. Les produits apparaissent dans la boutique de la vitrine (panier + code promo).

## P9 — Pilotage
1. **Tableau de bord** : clients, revenus, RDV à venir, note moyenne, courbe des revenus, meilleurs employés.
2. **Analytique** : CA, services populaires, heures de pointe, statuts RDV, performance par employé, meilleurs clients, moyens de paiement → Export CSV.
3. Côté employé : classement mensuel, top 5, revenus par mois.

## P10 — Mise en service d'un salon partenaire
1. Le super admin crée le salon et son administrateur (`/super-admin/tenants/new`, `/admins/new`).
2. L'admin s'abonne (`/admin/subscription`) — offre officielle : 5 000 F/mois, ou 50 000 F/an (2 mois offerts) → demande `pending`.
3. Le super admin valide (`/super-admin/subscriptions/validation`) → accès complet.
4. L'admin personnalise sa vitrine (`/admin/settings` : Hero, Branding…), ajoute services, équipe, produits.
5. Il partage son salon par QR code / WhatsApp depuis le tableau de bord.
