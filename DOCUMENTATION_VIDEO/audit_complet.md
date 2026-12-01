# Audit complet — BeautyFlow sur SalonAfrique.net

> **Objet** : préparer 4 tutoriels clients diffusés sur les téléviseurs des salons partenaires.
> **Méthode** : lecture du code (`web/src`, `web/server`, `prisma/schema.prisma`) et vérification sur le site réel `https://salonafrique.net`, en lecture seule. Toute écriture était bloquée par le navigateur de capture : aucune donnée n'a été créée ni modifiée en production.
> **Date** : 01/12/2026 · **Commit analysé** : `96d2104` (branche `main`). Aucun fichier applicatif n'a été modifié.
> La version précédente de cet audit (30/11/2026, orientée vidéos commerciales) est conservée dans `archive_2026-11-30/`.

---

## 1. Architecture réelle : SalonAfrique.net et BeautyFlow

| Niveau | Réalité dans le code | Ce que voit le client |
|---|---|---|
| **SalonAfrique.net** | Domaine unique qui sert le front React et l'API Express (`web/server/index.js`). La page `/` (`HomePage.jsx`) liste les salons partenaires via `GET /api/public/tenants`. | La plateforme d'accueil, avec la section « Nos salons partenaires ». |
| **BeautyFlow** | Le nom de l'application (logo, PWA « BeautyFlow », en-tête). | Le logo et le nom « BeautyFlow » en haut de l'accueil. |
| **Application BeautyFlow d'un salon** | Chaque salon est un *tenant* (`Tenant`, identifié par un `slug`). Son application publique est `salonafrique.net/showcase/<slug>` (`TenantShowcase.jsx`), avec ses sous-pages `/gallery`, `/services`, `/booking`… La carte cadeau est sur `/gift-cards/tenant/<slug>`. Nom, logo, couleurs, photos de couverture, prestations, produits, équipe, horaires et contact sont propres au salon. | L'en-tête affiche le **nom et le logo du salon** (ex. « KadiShop »). Plus de mention des autres salons. |

**Isolement entre salons (vérifié).**
- Toutes les données passent par `POST /api/data/query` (`server/data.js`), qui filtre par `tenant_id`.
- Sur l'application d'un salon, chaque requête est filtrée sur l'identifiant de ce salon : prestations, produits, tickets, rendez-vous, cartes cadeaux et commandes.
- Un client qui a choisi son salon ne voit que l'offre de ce salon.

**Quels salons apparaissent sur l'accueil.**
- Un salon n'apparaît que s'il est **actif**, marqué « visible sur l'accueil » (`showOnHome`) et couvert par un **abonnement valide**.
- La liste est triée par ordre **alphabétique**.

## 2. Comment un client retrouve son salon

| Moyen | Existe ? | Détail |
|---|---|---|
| Liste « Nos salons partenaires » sur l'accueil | ✅ | Grille de cartes (logo, nom, ville, note), en 2 colonnes sur téléphone. Un toucher sur la carte ouvre l'application du salon. |
| **Champ de recherche de salon** sur l'accueil | ❌ | **Il n'y a pas de champ « rechercher un salon » sur l'accueil.** Le client fait défiler la liste jusqu'à « Nos salons partenaires ». Avec 5 salons aujourd'hui, c'est simple ; au-delà de 20 ou 30, ce sera pénible. |
| Bouton « Voir tous les salons » | ⚠️ | Il mène à `/services`, le catalogue de services, et **pas** à une liste de salons. |
| Lien direct `salonafrique.net/showcase/<slug>` | ✅ | Ouvre directement l'application du salon. |
| QR code du salon | ✅ | Le bouton « Partager mon salon » du tableau de bord admin (`AdminShareButton`) génère un QR code et des liens WhatsApp ou Facebook. **Idéal à afficher en fin de tutoriel sur la TV de chaque salon.** |
| Installation en application (PWA) | ✅ | Le site est installable. Il retient le dernier salon visité (`beautyflow_last_slug`) et peut y revenir. |

**Conséquence pour la narration.** Dire « Allez sur SalonAfrique.net, puis **trouvez votre salon dans la liste Nos salons partenaires** et touchez-le ». Ne pas dire « tapez le nom de votre salon dans la recherche », car ce champ n'existe pas.

## 3. Les 4 parcours clients : état réel

Légende : ✅ fonctionne · ⚠️ fonctionne avec une réserve · ❌ absent ou cassé

### 3.1 Prendre un ticket — ✅ (avec réserves)

**Accès et formulaire**
- Depuis l'application du salon, chaque prestation porte un bouton **« Prendre ticket »**.
- Le formulaire « Prendre un ticket » s'ouvre (`TakeTicketModal`) :
  - Nom complet (**obligatoire**) ;
  - Numéro de téléphone (facultatif) ;
  - Quartier ou secteur (facultatif) ;
  - récapitulatif (service, durée, prix) et mention « Pas besoin de compte ».
- Bouton **« Prendre le ticket »**. Le résultat est un message « Ticket #N pris avec succès ! » et une fenêtre **« Ticket pris ! »** : grand numéro, service, client, téléphone, date, statut « En attente », « Soyez attentif à l'appel de votre numéro ».

**Mes tickets**
- Bouton dans l'en-tête de l'application du salon.
- Le client **tape son nom** (recherche partielle sur `client_name`). Il voit ses tickets, leur statut (en attente, appelé, en cours, terminé), sa **position dans la file**, et peut filtrer.

**Réserves**
- ⚠️ Après la prise de ticket, le nom n'est pas mémorisé pour « Mes tickets » : le client doit le **retaper**.
- ⚠️ Confidentialité : la recherche par nom partiel affiche les tickets d'autres clients portant un nom proche (ex. « Awa »).
- ⚠️ La notification « C'est bientôt votre tour » n'est envoyée qu'aux clients **connectés à un compte** qui ont activé les notifications. Un client sans compte n'en reçoit pas.
- ⚠️ Cette notification ouvre `/mon-ticket`, une route qui n'existe pas.
- ✅ Côté salon : appel du ticket, annonce vocale et affichage sur la TV (`/public-display/<id>`).

### 3.2 Prendre un rendez-vous — ✅ (avec réserves)

**Le parcours** : bouton **« Prendre RDV »** de l'application du salon, qui ouvre `/booking/tenant/<slug>`, un assistant en **5 étapes** :
1. **Votre salon** : confirmation du salon, puis « Continuer ».
2. **Choisissez un service** : liste des prestations avec prix et durée.
3. **Date et heure** : calendrier (jours passés désactivés), puis **créneaux disponibles** toutes les 30 min, puis « Continuer ».
4. **Vos coordonnées** : Nom complet (obligatoire), Téléphone, Notes spéciales, puis « Vérifier la réservation ».
5. **Récapitulatif** : prestation, salon, date et heure, informations, mention « En attente de confirmation », puis **« Confirmer et réserver »**.

**Le résultat**
- Page **« Réservation confirmée ! »** (`/booking/success`) : numéro de réservation, prestation, date, statut « en attente », bouton « Mes rendez-vous ».
- Le salon reçoit une notification ; il confirme ensuite le rendez-vous.

**Mes rendez-vous**
- Bouton de l'application du salon, ou de la page de succès.
- Sur le même téléphone, le nom saisi est retenu et les rendez-vous s'affichent automatiquement. Sinon, le client cherche par nom ou par e-mail.

**Réserves**
- ❌ **Bogue** : à l'étape 2, le **premier toucher** sur une prestation affiche « Veuillez sélectionner un service ». Il faut toucher **deux fois**. Cause : l'état React est lu avant sa mise à jour (`BookingPage.jsx`, `onClick` qui appelle `setSelectedService` puis `handleNext`). Ce bogue est vu par tous les clients. **À corriger avant de tourner le tutoriel**, sinon la vidéo montrerait une manipulation fausse ou un message d'erreur.
- ⚠️ Pas de choix de l'employé : le rendez-vous est « en attente d'assignation par le salon ».
- ⚠️ Pas de champ e-mail dans le formulaire invité : « Mes rendez-vous » s'appuie sur le nom, avec le même risque de confidentialité que pour les tickets.

### 3.3 Acheter une carte cadeau — ⚠️ (pas de paiement en ligne)

**Accès** : bouton **« Offrir une carte cadeau »**, dans le bloc d'informations de l'application du salon (en bas de page). Il ouvre `/gift-cards/tenant/<slug>`.

**Le formulaire « Créer votre carte cadeau »** (`GiftCardPublic.jsx`) :
- **Montant** : boutons 5 000 / 10 000 / 15 000 / 20 000 / 25 000 / 30 000 / 50 000 FCFA, ou montant libre (minimum 1 000) ;
- **Occasion** : 16 choix, dont Anniversaire, Saint-Valentin, Fête des mères… ;
- **Destinataire** : nom et téléphone (obligatoires) ;
- **De la part de** : nom et téléphone (obligatoires) ;
- **Message personnalisé** (500 caractères) ;
- **Mode de livraison** : WhatsApp ou en présentiel ;
- encart « Vous pouvez payer directement en caisse au moment de la réception de la carte » ;
- bouton **« Créer la carte »**.

**Le résultat**
- Écran **« En attente de validation »** avec l'aperçu de la carte aux couleurs du salon : montant, destinataire, expéditeur, message, code `GC-…` et QR code.
- Boutons **PDF**, **WhatsApp**, **Copier**, **Imprimer** et « Créer une autre carte ».
- Section **« Mes cartes »** : retrouvée par numéro de téléphone, avec le bouton « Actualiser ».

**Réserves**
- ⚠️ **Il n'existe pas de catalogue de « cartes disponibles »** à choisir. Le client compose sa carte (montant et occasion). Le tutoriel doit montrer « choisissez un montant », pas « choisissez une carte ».
- ⚠️ **Aucun paiement en ligne.** La carte est créée « en attente ». Le client **paie à la caisse du salon**, puis le salon la valide, la livre, et elle est utilisée. Le mot « acheter » doit être expliqué : « commandez en ligne, réglez en caisse ».

### 3.4 Acheter un produit dans la galerie — ⚠️ (paiement en caisse, historique inaccessible)

**Accès** : menu ou lien **« Galerie »** de l'application du salon, qui ouvre `/showcase/<slug>/gallery`, titrée « Galerie – <nom du salon> ».

**Consultation**
- Liste **« Nos produits »** : recherche, filtres par catégorie, prix, stock et bouton **« Ajouter au panier »** sur chaque produit.
- Un toucher sur l'image ouvre le **détail** : photo, catégorie, prix, description.

**Commande**
- Une icône **panier** flottante apparaît avec le nombre d'articles. Le panier « Votre commande » permet d'ajuster les quantités et d'appliquer un **code promo**.
- Champs « Votre nom complet » et « Votre numéro de téléphone » (obligatoires), puis **« Valider ma commande »**.

**Le résultat**
- Message « Commande validée ! Total : … FCFA ».
- **« Reçu de commande »** : numéro `RCP-…`, articles, total et « Ce document fait foi de commande ». La commande est « en attente » et sera **réglée en caisse**, où le caissier la retrouve dans « Commandes à encaisser ».

**Réserves**
- ⚠️ **Données de démonstration** : dans KadiShop, la galerie contient 6 « produits » qui sont en réalité des **prestations recopiées** (Coupe, Entretien cheveux, Lissage brésilien, Manucure, Pédicure…, stock 10). Pour un tutoriel crédible, il faut **ajouter de vrais produits** dans KadiShop (ex. shampooing, huile capillaire, vernis), avec photos et prix.
- ❌ **« Mes commandes » est inaccessible.** La fonction d'historique (`handleViewOrderHistory`) existe dans le code, mais **aucun bouton ne l'appelle**. De plus, elle utilise `selectedTenant`, vide sur l'application d'un salon. Le client ne peut revoir que le reçu affiché juste après la commande.
- ⚠️ **Aucun paiement en ligne** : commande en ligne, règlement en caisse.
- ⚠️ **Le stock n'est pas réservé** à la commande. Il n'est décrémenté qu'à l'encaissement.

## 4. Paiements — à dire clairement dans les vidéos

- **Aucun paiement en ligne n'est branché.**
  - Espèces, carte, Wave, Orange Money et Moov Money sont des moyens d'**encaissement en caisse**, choisis par le caissier.
  - Les réglages Stripe, Wave et Orange du super admin sont de la configuration non utilisée. `PaymentIntegrationPage` n'est pas routée.
- Pour les cartes cadeaux et les produits, le client **commande en ligne** et **paie au salon**.
- **Aucune vidéo ne doit montrer ni promettre un paiement en ligne.**

## 5. Notifications

- **Push Web (Firebase)** : rendez-vous confirmé, reprogrammé ou annulé, rappels 24 h et 1 h, « C'est bientôt votre tour ». **Uniquement pour les comptes connectés** qui ont accepté les notifications.
- **Le salon** reçoit « nouveau ticket » et « nouveau rendez-vous ».
- **En salle d'attente** : annonce vocale et écran TV (`/public-display/<id>`). C'est le canal universel pour suivre son tour.

## 6. Limites et problèmes à connaître avant la production

| # | Problème | Effet sur les tutoriels | Action proposée (à décider par vous) |
|---|---|---|---|
| 1 | Pas de recherche de salon sur l'accueil | La narration dit « trouvez votre salon dans la liste » | Optionnel : ajouter un champ de recherche, puis adapter la vidéo |
| 2 | « Voir tous les salons » mène à `/services` | Ne pas montrer ce bouton | Corriger le lien |
| 3 | Bogue du double toucher (réservation, étape 2) | Bloque un tutoriel propre | **Corriger avant de tourner la vidéo 2** |
| 4 | « Mes commandes » sans bouton | La vidéo 4 s'arrête sur le reçu | Optionnel : brancher l'historique |
| 5 | Produits de KadiShop = prestations recopiées | Vidéo 4 peu crédible | **Ajouter de vrais produits de démonstration** |
| 6 | Pas de catalogue de cartes cadeaux | Vidéo 3 : « composez votre carte » | Aucune, adapter le texte |
| 7 | Paiement uniquement en caisse | Vidéos 3 et 4 : « réglez au salon » | Aucune |
| 8 | Recherche « Mes tickets » et « Mes rendez-vous » par nom partiel | Risque de confidentialité | À traiter côté application |
| 9 | Nom non mémorisé après la prise de ticket | Le client retape son nom dans « Mes tickets » | Optionnel : mémoriser le nom |
| 10 | Notification « bientôt votre tour » réservée aux comptes, lien vers `/mon-ticket` inexistant | Ne pas promettre de notification aux clients sans compte | Corriger la route |

## 7. Données de démonstration et sécurité de tournage

**Le problème.** Pour montrer de **vrais résultats** dans « Mes tickets » et « Mes rendez-vous », ces écrans lisent la base réelle. Un ticket simulé (bloqué avant la base) ne peut pas y apparaître sans **fabriquer** la réponse, ce que vous excluez à juste titre.

**Les deux options possibles, à valider :**
1. **Créer de vraies opérations de test dans KadiShop**, votre salon de démonstration, avec des noms fictifs : un ticket, un rendez-vous, une carte cadeau, une commande. Il faut votre **autorisation explicite**. Les opérations seront ensuite annulées ou archivées depuis l'admin KadiShop. Inconvénient : l'admin KadiShop reçoit les notifications « nouveau ticket » et « nouveau rendez-vous ».
2. **Une base locale de démonstration** (MySQL/XAMPP, `npm run dev:all`), alimentée en données fictives. C'est la plus sûre pour la production, mais elle demande une installation : base de données, comptes et salon de test.

Sans l'une de ces deux options, les tutoriels s'arrêtent sur l'écran de confirmation immédiat (« Ticket pris ! », « Réservation confirmée ! »…), qui est affiché par l'application elle-même, et ne montrent pas « Mes tickets » ou « Mes rendez-vous » remplis.

## 8. Identité visuelle à réutiliser

- **Logo BeautyFlow** : `studio-video/public/brand/logo-lockup.png`.
- **Couleurs** : rose `#ec4899`, violet `#a21caf` → magenta, violet profond `#2E1A5C`, or `#DD9A18`.
- **Typographies** : Outfit (titres) et Plus Jakarta Sans (texte).
- **Identité de chaque salon** : logo, couleur principale et nom, disponibles via `GET /api/public/tenants/<slug>`. Ils permettent de **personnaliser** chaque tutoriel (voir `recommandations_videos.md`).

---

## 9. Corrections apportées au code (01/12/2026) — non déployées, non commitées

Corrections demandées par le porteur du projet après l'audit. Toutes compilent (`vite build` réussi) et passent le lint sans erreur. Les requêtes de « Mes tickets » et « Mes rendez-vous » ont été vérifiées sur le serveur réel, en lecture seule. **Elles ne seront visibles sur salonafrique.net qu'après votre déploiement.**

| # (§ 6) | Problème | Correction | Fichiers |
|---|---|---|---|
| 8, 9 | « Mes tickets » listait tous les tickets du salon (111), avec les noms d'autres clients, et la recherche par nom partiel trouvait les homonymes | Seuls les tickets **du jour** encore actifs (**en attente, appelé, en cours**) au **nom exact** du client (insensible aux majuscules) sont affichés. Un ticket terminé, annulé ou archivé **disparaît** de la vue client. Suppression de la liste « tous les tickets » et du bouton « Voir tous les tickets » | `src/pages/TenantShowcase.jsx` |
| — | « Position dans la file #3 » mais « Devant vous 0 » | Position = tickets « en attente » du jour devant le sien + 1 ; « devant vous » calculé sur la même file | idem |
| — | Rien n'indiquait au client que son tour était venu | Bandeau « 🔔 C'est votre tour ! » quand le ticket est appelé, et **rafraîchissement automatique toutes les 30 s** tant que la fenêtre est ouverte | idem |
| 9 | Le nom n'était pas mémorisé après la prise de ticket | Le nom est mémorisé sur l'appareil : « Mes tickets » s'ouvre directement sur le ticket | idem |
| 8 | « Mes rendez-vous » : recherche par nom partiel, rendez-vous terminés et passés affichés | Seuls les rendez-vous **à venir** encore actifs (**en attente, confirmé, en cours**) au **nom exact** ou à l'**e-mail exact**. Les terminés, annulés ou passés disparaissent de la vue client, ainsi que la pastille « Terminés » | `TenantShowcase.jsx`, `BookingSuccessPage.jsx` |
| 3 | Réservation : il fallait toucher deux fois la prestation (« Veuillez sélectionner un service ») | Un seul toucher passe directement à l'étape « Date et heure » | `src/pages/BookingPage.jsx` |
| — | Page de succès : « Un email de confirmation vous a été envoyé » alors qu'aucun e-mail n'est demandé | Message affiché seulement si un e-mail a été saisi ; sinon « Retrouvez votre réservation dans Mes rendez-vous » | `src/pages/BookingSuccessPage.jsx` |
| — | Reçu de commande : « Méthode : pending » | « Méthode : À régler en caisse » | `src/pages/GalleryPage.jsx` |
| 10 | La notification « C'est bientôt votre tour » ouvrait `/mon-ticket` (page inexistante) | Elle ouvre l'application du salon (`/showcase/<salon>`), où se trouve « Mes tickets » | `server/push/events.js` |

### Côté salon (admin) : volontairement inchangé

Un ticket terminé garde son statut **« Terminé »** côté admin. La **caisse** (« Prestations terminées à encaisser ») et les **statistiques des employés** s'appuient sur ce statut. Il est archivé, comme avant, par « Réinitialiser la file » (archivage des tickets du jour). Le client, lui, ne le voit plus dès qu'il est terminé. Un archivage automatique à la fin du service est possible, mais il modifierait les statistiques des employés : c'est une décision à prendre.

### Restent à traiter (non corrigés)

- **Recherche de salon sur l'accueil** (§ 6.1) et bouton « Voir tous les salons » qui mène à `/services` (§ 6.2) : il faudrait une page ou un champ de recherche de salons. C'est une évolution, pas une simple correction.
- **« Mes commandes » dans la galerie** (§ 6.4) : l'historique existe dans le code mais n'est relié à aucun bouton.
- **Tutoriels vidéo** : après le déploiement, la vidéo 2 (double toucher) et la vidéo 1 (fenêtre « Mes tickets ») seront à retourner pour refléter les nouveaux écrans.

## 10. Recherches multicritères côté public (01/12/2026)

Module commun `web/src/lib/publicSearch.js`. Le client tape **une seule valeur**, et l'application reconnaît ce que c'est : un nom, un téléphone sous **tous les formats** (espaces, `+226`, `00226`), un e-mail, un numéro de ticket ou un code (`GC-…`, `RCP-…`). Toutes les correspondances sont **exactes** et insensibles aux majuscules : un nom partiel ne renvoie rien, pour que personne ne voie les données d'un autre client.

| Écran public | Critères | Vérifié sur le serveur réel (lecture seule) |
|---|---|---|
| Accueil : **recherche de salon** (nouveau champ) | Nom, ville, adresse, description. Plusieurs mots, sans tenir compte des accents ni des majuscules | Filtre local sur la liste publique des salons |
| **Mes tickets** | Nom, téléphone, n° de ticket du jour | ✅ « 70000001 », « +226 70 00 00 01 », « 1 », « awa test » → ticket n° 1 ; « Awa » → rien |
| **Mes rendez-vous** (salon et page de succès) | Nom, téléphone (mode « Nom ou téléphone ») ou e-mail | ✅ « 70 00 00 02 », « mariam test » → rendez-vous n° 01 |
| **Mes cartes** (nouveau champ « Rechercher ») | Téléphone du destinataire ou de l'expéditeur, code de la carte | ✅ « GC-083179-2BVV », « 70 00 00 04 » → la carte |
| **Mes commandes** (nouveau bouton dans la galerie) | Téléphone, tous formats (jamais le n° de reçu seul, qui se devine) | ✅ « 70000005 » → RCP-6649 |
| Prestations, galerie de produits | Nom, description, catégorie (déjà multicritère) | Inchangé |

Le bouton « Voir tous les salons » ne mène plus à `/services`. Il efface la recherche et revient au champ de recherche.
