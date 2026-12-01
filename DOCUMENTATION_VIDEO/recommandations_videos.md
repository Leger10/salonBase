# Recommandations — 4 tutoriels clients pour les TV des salons

> Mise à jour du 01/12/2026. Les storyboards détaillés viendront en phase 3, après votre validation de l'audit.
> Ancienne version (10 vidéos commerciales) : `archive_2026-11-30/recommandations_videos.md`.

## 1. Principes communs aux 4 vidéos

1. **Un seul geste par vidéo**, expliqué du début à la fin, sans rien supposer.
2. **Le tronc commun est universel**, identique dans les 4 vidéos (environ 8 s) : Chrome ou Safari → `salonafrique.net` → « Nos salons partenaires » → **votre salon**.
   - Narration type : « Ouvrez votre navigateur et tapez salonafrique.net. Descendez jusqu'à Nos salons partenaires, puis touchez **votre salon**. »
   - **Ne jamais dire « choisissez KadiShop ».** À l'image, KadiShop est le salon de démonstration. Une étiquette discrète « Salon de démonstration » s'affiche à côté de sa carte, et une flèche animée « Votre salon ici » pointe la grille.
3. **Vraies manipulations**, comme dans la pub déjà réalisée :
   - captures réelles du site, une par frappe ;
   - un doigt animé qui se déplace et touche, avec onde au toucher ;
   - clavier qui s'ouvre, texte saisi lettre par lettre ;
   - zoom sur le champ ou le bouton actif, cercle pulsé, flèche et numéro d'étape à l'écran (« Étape 2/5 »).
4. **Dire la vérité sur le paiement** : pour les cartes cadeaux et les produits, « Commandez en ligne, **réglez au salon** ».
5. **Fin personnalisable par salon** (environ 4 s) : nom et logo du salon, son lien direct `salonafrique.net/showcase/<slug>` et **son QR code** (« Scannez pour ouvrir l'application de notre salon »).
6. **Lisible sur une TV à 3–4 m** :
   - sous-titres de 44 px minimum (Full HD), en gras, sur bandeau sombre ;
   - téléphone affiché grand, à environ 75 % de la hauteur ;
   - pas de petits textes.
7. **Diffusion en boucle**, souvent sans le son :
   - les sous-titres et les étiquettes d'étape doivent suffire à comprendre ;
   - la fin enchaîne proprement avec le début ;
   - pas de musique envahissante.

## 2. Voix off

- **Voix féminine française, chaleureuse et dynamique.** Proposition : **« Alimata – Professional and Welcoming »** (ElevenLabs, accent ouest-africain léger), déjà utilisée pour l'annonce TV des pubs.
- Votre abonnement ElevenLabs Starter couvre l'usage commercial. Il reste environ 32 900 caractères ce mois-ci (vérifié le 01/12/2026) ; les 4 tutoriels en demandent environ 3 000.
- Phrases courtes, à l'impératif doux : « Touchez… », « Saisissez… », « Validez… ». Le rythme est calé sur les gestes.

## 3. Durées estimées

| Vidéo | Étapes réelles | Durée estimée |
|---|---|---|
| 1. Prendre un ticket | Tronc commun + 7 gestes + Mes tickets | **40–45 s** |
| 2. Prendre un rendez-vous | Tronc commun + 5 étapes de l'assistant + Mes rendez-vous | **50–55 s** (le parcours a 5 étapes) |
| 3. Commander une carte cadeau | Tronc commun + 7 champs + résultat + paiement en caisse | **45–50 s** |
| 4. Commander un produit | Tronc commun + galerie + détail + panier + commande + reçu + paiement en caisse | **45–50 s** |

Comme vous l'avez indiqué, la compréhension passe avant la durée de 30–40 s.

## 4. Prérequis avant de tourner (décisions à prendre)

| # | Sujet | Pourquoi | Options |
|---|---|---|---|
| A | **Données de démonstration réelles** | « Mes tickets », « Mes rendez-vous » et « Mes cartes » lisent la vraie base. Sans opération réelle, ces écrans resteraient vides, et vous excluez à juste titre les résultats fabriqués. | **A1** : vous m'autorisez à créer, **dans KadiShop uniquement**, 1 ticket, 1 rendez-vous, 1 carte cadeau et 1 commande avec des noms fictifs. Vous les annulez ou archivez ensuite depuis l'admin KadiShop. **A2** : base locale de démonstration, plus sûre mais avec installation (MySQL et serveur local) |
| B | **Bogue du double toucher** (réservation) | La vidéo 2 montrerait un message d'erreur ou un geste faux | Le corriger dans l'application avant le tournage (hors de ma mission actuelle : je ne modifie rien sans votre accord) |
| C | **Vrais produits dans KadiShop** | La galerie de démonstration contient des prestations recopiées | Ajouter 4 à 6 vrais produits (photo, prix, catégorie) depuis l'admin KadiShop |
| D | **« Mes commandes »** | Inaccessible, la vidéo 4 s'arrêtera sur le reçu | Accepter, ou brancher l'historique dans l'application |
| E | **Recherche de salon** | Absente sur l'accueil | Narration « trouvez votre salon dans la liste », ou ajout d'un champ de recherche |

## 5. Production technique (réutilise le studio existant)

- **Outil** : le studio Remotion déjà en place dans `studio-video/` (React, rendu MP4 H.264). **Aucune nouvelle dépendance n'est nécessaire.**
- **Captures** : le script `studio-video/scripts/capture.mjs`, avec le Chrome de Remotion et un écran de téléphone de 390×844 en ×3.
  - Il produit une capture par frappe et la position exacte de chaque toucher.
  - Par défaut, il bloque toute écriture en production. Si vous choisissez l'option A1, il laissera passer uniquement les opérations autorisées sur KadiShop.
- **Gabarit commun** : un composant `TutorielSalon` paramétrable.

  ```ts
  { salonNom, salonLogo, couleurPrincipale, lienDirect, qrCode, voixOff, langue }
  ```

  - Les 4 vidéos partagent l'intro (tronc commun), le téléphone, le doigt, le clavier, les étiquettes d'étape et la fin personnalisée.
  - Pour un salon donné, on change ces paramètres et on relance le rendu (une commande).
  - Le parcours à l'image reste celui de KadiShop, présenté comme démonstration.
- **Formats** :
  - **16:9 en 1920×1080, H.264, MP4, 30 i/s** pour les TV (débit élevé, sans bandes) ;
  - **9:16 en 1080×1920** pour WhatsApp, TikTok, Instagram et Facebook : déjà prévu par le gabarit, comme pour les pubs.
- **Dossier de production** : `VIDEO_SPOTS_CLIENTS/`
  - `TICKETS/`, `RENDEZ_VOUS/`, `CARTES_CADEAUX/`, `GALERIE_PRODUITS/`, chacun avec `storyboard.md`, `narration.md` et `sous-titres.srt` ;
  - `AUDIO/` : voix off ;
  - `CAPTURES/` : captures par vidéo ;
  - `STORYBOARDS/` : planches visuelles ;
  - `EXPORTS_MP4/` : rendus finaux.
  - Il sera créé en phase 3, après votre validation.

## 6. Ce que les tutoriels ne diront pas

- Pas de paiement en ligne.
- Pas de notification push promise aux clients sans compte.
- Pas de chat IA.
- Pas de bouton « Voir tous les salons ».
- Pas de « Mes commandes ».

## 7. Ordre de travail proposé (conforme à votre méthode)

1. **Vous validez cet audit** et les prérequis A à E.
2. **Phase 3** : je rédige les 4 storyboards (scènes, gestes, textes, narration, animations, durées) dans `VIDEO_SPOTS_CLIENTS/STORYBOARDS/`.
3. **Phase 4** : vous validez les storyboards.
4. **Phase 5** : je produis **uniquement la vidéo 1** (ticket) en 16:9 et je vous la présente.
5. **Phase 6** : après votre accord, je produis les vidéos 2, 3 et 4.
