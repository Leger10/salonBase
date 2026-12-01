# Fonctionnalités — ce qu'un client peut réellement faire

> Mise à jour du 01/12/2026 (tutoriels clients). Les fonctionnalités des espaces salon, employé et super admin sont décrites dans `archive_2026-11-30/fonctionnalites.md` et dans `audit_complet.md`.
> Légende : ✅ fonctionne · ⚠️ fonctionne avec une réserve · ❌ absent ou cassé.

## 1. Client sans compte (le cas des tutoriels)

| Fonctionnalité | Où | État | Ce que le client doit savoir |
|---|---|---|---|
| Trouver son salon | Accueil → « Nos salons partenaires » | ✅ | Liste alphabétique, **pas de champ de recherche**. Ou lien direct / QR code du salon |
| Voir l'application de son salon | `/showcase/<slug>` | ✅ | Nom, logo, couleurs, prestations, équipe, avis, horaires, contact du salon uniquement |
| **Prendre un ticket** | Bouton « Prendre ticket » sur une prestation | ✅ | Nom obligatoire, téléphone et quartier facultatifs, sans compte |
| Suivre ses tickets | « Mes tickets » | ⚠️ | Retaper son nom ; on voit le statut et sa position |
| Suivre la file en salle | Écran TV du salon + annonce vocale | ✅ | Le numéro appelé et la place s'affichent |
| **Prendre un rendez-vous** | « Prendre RDV » → assistant en 5 étapes | ⚠️ | Prestation, date, créneau, coordonnées, confirmation. **Bogue : toucher 2 fois la prestation** |
| Retrouver ses rendez-vous | « Mes rendez-vous » | ✅ | Automatique sur le même téléphone, sinon recherche par nom |
| **Commander une carte cadeau** | « Offrir une carte cadeau » | ⚠️ | Montant au choix, occasion, destinataire, message. **Paiement à la caisse**, puis validation par le salon |
| Retrouver ses cartes | « Mes cartes » (page carte cadeau) | ✅ | Par numéro de téléphone |
| **Commander un produit** | « Galerie » → panier | ⚠️ | Ajout au panier, code promo, nom et téléphone, « Valider ma commande », reçu. **Paiement à la caisse** |
| Revoir ses commandes | — | ❌ | Pas de bouton « Mes commandes » ; seul le reçu immédiat est visible |
| Payer en ligne | — | ❌ | Inexistant. Tout se règle au salon |
| Notifications push | — | ⚠️ | Réservées aux comptes connectés |
| Noter un employé, laisser un avis | Vitrine | ✅ | Hors tutoriels |
| Chat IA | Accueil, contact | ❌ | Renvoie une erreur, à ne jamais montrer |

## 2. Client avec compte (`/client/*`)

- ✅ Tableau de bord, Mes rendez-vous (filtres, annulation), Fidélité, Profil, Promotions.
- ✅ Notifications push sur le téléphone : rendez-vous confirmé, rappels, « bientôt votre tour ».
- ❌ Historique, factures, favoris : pages en construction.
- Les tutoriels visent le **client sans compte**, le cas le plus courant. Un 5e tutoriel « Créer mon compte et activer les notifications » pourrait suivre.

## 3. Côté salon : ce que déclenchent les actions du client

| Action du client | Ce qui se passe côté salon |
|---|---|
| Ticket pris | Apparaît dans la file d'attente (admin et employés), notification « nouveau ticket ». Le salon l'appelle : annonce vocale et écran TV |
| Rendez-vous réservé | Statut « en attente », notification « nouveau rendez-vous ». Le salon le confirme et l'assigne à un employé |
| Carte cadeau créée | Statut « en attente » dans Cartes cadeaux. Paiement en caisse → payée → validée → livrée → utilisée |
| Commande produit | « Commandes à encaisser » en caisse. Le stock est décrémenté à l'encaissement |

## 4. Moyens de paiement (en caisse uniquement)

Espèces · Carte · Wave · Orange Money · Moov Money. Ils sont choisis par le caissier au moment de l'encaissement. La caisse délivre un reçu PDF.
