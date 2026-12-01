# Parcours utilisateurs — les 4 tutoriels, pas à pas

> Mise à jour du 01/12/2026. Chaque étape a été vérifiée dans le code et sur le site réel, en lecture seule.
> Les libellés entre guillemets sont **exactement** ceux affichés par l'application.
> Les parcours plus larges (salon, caisse, CRM…) sont dans `archive_2026-11-30/parcours_utilisateurs.md`.

## Tronc commun : accéder à l'application de SON salon (étapes 0 à 3, identiques dans les 4 vidéos)

| # | Action du client | Écran réel |
|---|---|---|
| 0 | Ouvrir **Chrome** (Android) ou **Safari** (iPhone) | Nouvel onglet |
| 1 | Toucher la barre d'adresse, taper **salonafrique.net**, valider | Accueil BeautyFlow : « Prenez soin de vous avec BeautyFlow » |
| 2 | Faire défiler jusqu'à **« Nos salons partenaires »** (« Cliquez sur un salon pour découvrir sa vitrine et réserver vos soins ») | Grille de cartes : logo, nom, ville, étoiles |
| 3 | **Toucher la carte de son salon** | Application BeautyFlow du salon : en-tête au nom et au logo du salon, boutons « Prendre RDV », « Mes tickets », « Mes rendez-vous » |

Raccourcis à mentionner : le **QR code** du salon, affiché à l'accueil ou sur la TV, ouvre directement l'étape 3. Le site peut être **ajouté à l'écran d'accueil**.

---

## T1 — Prendre un ticket

| # | Action | Écran / libellé réel |
|---|---|---|
| 4 | Faire défiler jusqu'aux prestations (onglet « Services ») | Cartes de prestation : catégorie, prix, durée, bouton **« Prendre ticket »** |
| 5 | Toucher **« Prendre ticket »** sur la prestation voulue | Fenêtre **« Prendre un ticket »**, « Pour le service : <prestation> » |
| 6 | Saisir **Nom complet** (obligatoire) | Champ « Entrez votre nom complet » |
| 7 | Saisir **Numéro de téléphone** et **Quartier ou secteur** (facultatifs) | Placeholders « +226 … », « Ex: Cocody, Plateau, Marcory… » |
| 8 | Vérifier le **Récapitulatif** (service, durée, prix) | « Pas besoin de compte, entrez simplement votre nom » |
| 9 | Toucher **« Prendre le ticket »** | Message « Ticket #N pris avec succès ! » et fenêtre **« Ticket pris ! »** : « Votre numéro #N », service, client, téléphone, date, « En attente », « Soyez attentif à l'appel de votre numéro » |
| 10 | Toucher « Fermer », puis **« Mes tickets »** | Fenêtre « Mes tickets » : champ de recherche par nom |
| 11 | Taper son nom → rechercher | Ticket(s) du jour : numéro, statut, **position dans la file** |
| 12 | En salle d'attente | La TV affiche « EN COURS D'APPEL · TICKET N° N · Place X » + annonce vocale |

## T2 — Prendre un rendez-vous

| # | Action | Écran / libellé réel |
|---|---|---|
| 4 | Toucher **« Prendre RDV »** | Assistant : étape 1 **« Votre salon »**, le salon est présélectionné, bouton **« Continuer »** |
| 5 | Étape 2 **« Choisissez un service »** : toucher la prestation (⚠️ **2 fois** tant que le bogue n'est pas corrigé) | Cartes : nom, description, durée, prix |
| 6 | Étape 3 **« Date et heure »** : toucher un jour du calendrier | « Créneaux disponibles » + date en toutes lettres |
| 7 | Toucher un **créneau** (ex. 10:00), puis **« Continuer »** | Créneau surligné |
| 8 | Étape 4 **« Vos coordonnées »** : **Nom complet***, **Téléphone**, Notes spéciales | « Pour les rappels et confirmations » |
| 9 | **« Vérifier la réservation »** | Étape 5 : récapitulatif (prestation, salon, « Date & heure », « Lieu », « Vos informations », « En attente de confirmation ») |
| 10 | **« Confirmer et réserver »** | **« Réservation Confirmée ! »**, « Merci, <nom>. Votre rendez-vous a été enregistré avec succès », **numéro de réservation**, détail de la prestation |
| 11 | **« Mes rendez-vous »** | Liste des rendez-vous du client dans ce salon, avec leur statut |
| 12 | Ensuite | Le salon confirme le rendez-vous et vous contacte si besoin |

## T3 — Commander une carte cadeau (règlement en caisse)

| # | Action | Écran / libellé réel |
|---|---|---|
| 4 | Faire défiler jusqu'au bloc d'informations, toucher **« Offrir une carte cadeau »** | Page « Créer votre carte cadeau » : « Remplissez les informations ci-dessous », bloc « Aperçu » |
| 5 | **Montant (FCFA)** : toucher un montant (5 000 → 50 000) ou saisir un montant libre | Bouton surligné |
| 6 | **Occasion** : ouvrir la liste et choisir (ex. « ❤️ Saint-Valentin ») | Liste de 16 occasions |
| 7 | **Destinataire** : Nom complet*, Téléphone* | — |
| 8 | **De la part de (Vous)** : Votre nom*, Votre numéro* | — |
| 9 | **Message personnalisé** (facultatif) | Compteur « /500 caractères » |
| 10 | **Mode de livraison** : WhatsApp ou En présentiel | Encart « Vous pouvez payer directement en caisse au moment de la réception de la carte » |
| 11 | **« Créer la carte »** | **« En attente de validation »** : aperçu de la carte aux couleurs du salon, code GC-…, QR code, boutons **PDF / WhatsApp / Copier / Imprimer**, « Présentez-vous en caisse avec le code … pour finaliser le paiement » |
| 12 | Ensuite | Paiement au salon → le salon valide la carte → elle est envoyée ou remise. **« Mes cartes »** permet de la retrouver par téléphone |

## T4 — Commander un produit dans la galerie (règlement en caisse)

| # | Action | Écran / libellé réel |
|---|---|---|
| 4 | Ouvrir le menu ☰ ou les liens de l'application, toucher **« Galerie »** | « Galerie – <nom du salon> », section « Nos produits » (nombre), recherche, filtres par catégorie |
| 5 | Filtrer par catégorie ou rechercher un produit | Cartes produit : photo, catégorie, **prix**, stock |
| 6 | Toucher la photo d'un produit | Détail : photo, catégorie, prix, description |
| 7 | **« Ajouter au panier »** | Message « <produit> ajouté au panier », le panier s'ouvre |
| 8 | Ajuster la quantité, saisir un **code promo** éventuel (ex. « ETE2026 ») | Sous-total, réduction, total |
| 9 | Saisir **« Votre nom complet * »** et **« Votre numéro de téléphone * »** | — |
| 10 | **« Valider ma commande »** | « Commande validée ! Total : … FCFA » et **« Reçu de commande »** : N° RCP-…, articles, total, « Ce document fait foi de commande » |
| 11 | Ensuite | Le client règle et récupère son produit **au salon**. Le caissier retrouve la commande dans « Commandes à encaisser » |

⚠️ Pas d'étape « Mes commandes » : l'historique existe dans le code mais n'est relié à aucun bouton.
