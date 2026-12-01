# Fonctionnalités par profil d'utilisateur

Uniquement ce qui est **réellement implémenté**. Les fonctions partielles sont signalées ⚠️, les absentes ne figurent pas (voir `audit_complet.md` §4).

---

## 1. Visiteur / client final (sans compte)

**Sur BeautyFlow (salonafrique.net)**
- Découvrir la plateforme et la liste des salons partenaires.
- Ouvrir la vitrine d'un salon.

**Sur la vitrine d'un salon (`/showcase/<slug>`)** — ne voit que l'offre de CE salon
- Parcourir services (prix, durée), équipe, avis, galerie, publications, infos pratiques, promotions.
- **Prendre un ticket** pour un service → numéro attribué, suivi dans « Mes tickets » et sur `/tickets`, annulation possible.
- **Réserver un rendez-vous** : service → date → créneau disponible → coordonnées → récapitulatif → confirmation.
- Retrouver ses rendez-vous par e-mail ou nom.
- **Créer une carte cadeau** : montant, bénéficiaire, occasion (anniversaire, mariage, naissance, diplôme, Noël…), message, moyen de paiement prévu → aperçu, PDF, partage WhatsApp, lien. Statut « en attente de validation ».
- Commander des produits (panier, code promo) ; le paiement se fait au salon.
- Noter un employé.
- Recevoir des notifications push (si autorisées).

## 2. Client connecté (`/client`)
- Tableau de bord : prochain RDV, autres RDV, visites totales, points de fidélité, dépenses totales, offres spéciales.
- Mes rendez-vous : filtres (en attente, confirmés, terminés, annulés), annulation.
- Fidélité : points, récompenses, historique, règles pour gagner des points.
- Promotions, profil (photo, infos).
- Notifications push : confirmation, reprogrammation, annulation, rappels 24 h et 1 h, « c'est bientôt votre tour ».

## 3. Administrateur de salon (`/admin`)

| Module | Actions |
|---|---|
| Tableau de bord | KPIs (clients, revenus, RDV à venir, note moyenne), évolution des revenus, meilleurs employés, derniers RDV, partage du salon (QR code, WhatsApp, Facebook…) |
| Rendez-vous | Liste et calendrier, créer un RDV, confirmer / terminer / annuler, filtres |
| File d'attente | Voir les tickets du jour, appeler (annonce vocale FR), démarrer, terminer, assigner un employé, afficher tous / archivés, exporter Excel / PDF, réinitialiser la file |
| Écran public | Ouvrir `/public-display/<id>` sur une TV : ticket « en cours d'appel », prochains numéros, annonces |
| Clients | Liste, recherche, export Excel, création, fiche 360° : visites, tickets, achats, notes internes, fidélité, cartes cadeaux, modification |
| Équipe | Ajouter un membre (crée son compte), actifs / inactifs, rôle caissier, classement, avis, archivage |
| Services | Services et catégories, actif / inactif, prix, durée, image |
| Produits & stock | Inventaire, prix achat / vente, quantités, statistiques par catégorie, alertes « stock bas » (< 5) et « rupture » |
| Caisse | Encaisser : prestation terminée (ticket), RDV, commande en ligne ; vente de produits ; montant reçu → monnaie rendue ; espèces / carte / Wave / Orange Money / Moov Money ; reçu PDF ; remboursement ; CA par employé ; historique ; export Excel |
| Cartes cadeaux | Créer, valider les demandes publiques, encaisser, livrer, marquer utilisée, annuler / réactiver, PDF, WhatsApp, vue grille ou tableau |
| Fidélité | Règles d'accumulation, paliers, récompenses, ajustement manuel des points |
| Promotions | Codes promo |
| Marketing ⚠️ | Campagnes email / SMS / relances enregistrées ; l'envoi ouvre la messagerie de l'appareil |
| Analytique | CA, services les plus demandés, heures de pointe, statuts des RDV, performance par employé, meilleurs clients, moyens de paiement, export CSV |
| Vitrine | Personnaliser Hero, statistiques, fonctionnalités, produits, CTA, footer, branding (couleurs, logo, galerie) avec aperçu |
| Publications | Annonces affichées sur la vitrine |
| Multi-établissement | Créer et gérer des succursales |
| Matériel | Inventaire du matériel |
| Réservation | Réglages de la réservation en ligne |
| Abonnement | S'abonner à BeautyFlow : **5 000 F/mois, ou 50 000 F/an (2 mois offerts)** ; demande validée par la plateforme (l'écran actuel affiche encore 4 formules, voir audit) |
| Support | Messages reçus, réponse WhatsApp |

## 4. Employé (`/employee`) — caissier si `is_cashier`
- Tableau de bord : revenus par mois, top 5 et classement mensuel, avis clients, clients fidèles, services demandés, RDV, file, transactions du jour, **onglet Caisse** pour les caissiers.
- Mes tickets (sa file), Mon planning (jour / semaine), Mes clients, Mon profil.

## 5. Super administrateur BeautyFlow (`/super-admin`)
- Pilotage global : KPIs, analytique système, rapports PDF.
- Salons : créer, activer, consulter ; administrateurs ; utilisateurs ; demandes de mot de passe.
- Abonnements : plans, paiements, **validation des demandes**.
- Catalogues globaux (services, produits), promotions et marketing globaux.
- Paramètres de la plateforme (branding, galerie de couverture), logs, support, notifications.
- Interne : partenariat & revenus, influenceurs.

## 6. Fonctionnalités transverses
- PWA installable (« BeautyFlow »), mode clair / sombre, responsive mobile.
- Notifications push (FCM) + rappels planifiés.
- Exports PDF / Excel / CSV.
- QR codes (partage de salon, cartes cadeaux).
- Médias sur Cloudinary.
- Isolation stricte des données par salon.

---

## Top 12 des fonctionnalités les plus « vidéogéniques »

1. Galerie cube 3D de l'accueil et vitrine aux couleurs du salon.
2. Prise de ticket sur mobile → numéro géant → appel vocal sur l'écran TV.
3. Écran public de file d'attente.
4. Réservation en 5 étapes avec créneaux disponibles.
5. Caisse : calcul automatique de la monnaie + choix Wave / Orange Money / Moov Money + reçu PDF.
6. Carte cadeau personnalisée avec occasion, aperçu et partage WhatsApp.
7. Fiche client 360° (onglets visites, achats, fidélité, notes).
8. Programme de fidélité (paliers, récompenses).
9. Inventaire avec badges « stock bas / rupture ».
10. Tableaux de bord Recharts (courbes CA, heures de pointe, performance employé).
11. Classement mensuel des employés (top 5).
12. Partage du salon par QR code / WhatsApp.
