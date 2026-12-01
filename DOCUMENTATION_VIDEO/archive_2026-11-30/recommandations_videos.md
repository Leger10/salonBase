# Série vidéo BeautyFlow — conception complète (10 films)

Format : MP4 1920×1080, 30 i/s, voix off féminine française, musique corporate légère (lo-fi / électro chic), sous-titres incrustés en option.
Règle de vérité : **chaque fonctionnalité montrée existe dans le code** (cf. `audit_complet.md`). Ne jamais montrer : chat IA, paiement en ligne, pages « en construction », partenariat / influenceurs.

Conventions des storyboards : `T` = timecode · **Écran** = capture réelle à montrer · *Animation* · ➜ transition.

---

## Charte commune à toute la série

| Élément | Choix |
|---|---|
| Ouverture (2 s) | Logo BeautyFlow : la silhouette en « S » se dessine (tracé SVG), les feuilles éclosent, le mot « BeautyFlow » glisse, signature « La gestion intelligente de votre activité beauté ». |
| Fermeture (4 s) | Carte de fin : logo + **salonafrique.net** + CTA propre à chaque vidéo, fond dégradé violet `#2E1A5C` → magenta `#ec4899`. |
| Habillage | Fond clair `#F3F4F7` ou sombre `#141822`, cartes arrondies 16 px, ombres douces, accent doré `#DD9A18` pour les chiffres clés. |
| Typo | Titres *Outfit* 700/800, textes *Plus Jakarta Sans* 500. |
| Maquettes | iPhone (client / vitrine), MacBook (admin), écran TV (file d'attente), tablette (caisse). |
| Mouvements | Ressorts doux (spring damping 14–18), zooms caméra 1,0 → 1,35 sur la zone utile, parallaxe légère 3D (rotation Y ±8°). |
| Curseur | Curseur / doigt animé qui « clique » avec onde rose. |
| Voix | Féminine, chaleureuse, rythme posé (≈ 140 mots/min). |

---

## V1 — « SalonAfrique.net : votre salon entre dans l'ère BeautyFlow » (institutionnelle)

- **Objectif pédagogique** : faire comprendre ce qu'est BeautyFlow et comment on y accède.
- **Objectif commercial** : notoriété, inciter les gérants à rejoindre la plateforme.
- **Public** : gérants de salons, barbiers, instituts, spas, prestataires à domicile ; partenaires.
- **Durée** : 75 s.

| T | Écran / visuel | Texte à l'écran | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–4 | Intro logo | — | — | Logo dessiné | fondu blanc |
| 4–12 | Navigateur stylisé, page vierge | — | « Tout commence par une adresse simple. » | Frappe lettre par lettre « salonafrique.net » dans la barre d'adresse, touche Entrée qui pulse | zoom avant dans l'écran |
| 12–22 | **Écran : `/` HomePage** (hero + cube) dans un MacBook | « BeautyFlow » | « SalonAfrique.net vous ouvre les portes de BeautyFlow, la plateforme qui réunit les salons de beauté partenaires. » | Le MacBook pivote de 15° à 0°, le cube de couvertures tourne | panoramique vers le bas |
| 22–32 | **Écran : liste des salons partenaires** | « Un réseau de salons partenaires » | « Chaque salon y dispose de son propre espace, de ses prestations et de son identité. » | Cartes de salons qui apparaissent en cascade (stagger 80 ms) | zoom sur une carte |
| 32–50 | Split : à gauche iPhone (vitrine), à droite MacBook (tableau de bord admin) | « Pour vos clients » / « Pour vous » | « Vos clients réservent, prennent un ticket et offrent des cartes cadeaux. Vous, vous gérez tout : rendez-vous, caisse, équipe, stock et statistiques. » | 6 icônes animées du logo (RDV, Clients, Encaissement, Spa, Ongles, Pilotage) orbitent puis se rangent | balayage diagonal rose |
| 50–64 | Mosaïque rapide de 6 écrans réels (file d'attente, caisse, cartes cadeaux, fiche client, stock, analytique) | Mots-clés qui claquent | « Une seule application, pensée pour les salons, barbershops, instituts, spas et prestataires à domicile. » | Grille 3×2 qui se recompose, chaque tuile zoome 0,9 → 1 | fondu vers dégradé |
| 64–75 | Fin | « salonafrique.net — Rejoignez le réseau BeautyFlow » · « 5 000 F/mois · 50 000 F/an » | « BeautyFlow, à partir de 5 000 francs par mois. La gestion intelligente de votre activité beauté. » | Carte de fin, prix en doré | — |

---

## V2 — « Le réseau des salons partenaires »

- **Objectif pédagogique** : expliquer le modèle plateforme centrale ↔ salons indépendants et l'étanchéité entre salons.
- **Objectif commercial** : rassurer le gérant (ses clients et ses données restent les siens), annoncer l'offre : **5 000 F/mois, ou 50 000 F/an (2 mois offerts)**.
- **Public** : gérants hésitants, partenaires, investisseurs.
- **Durée** : 60 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–15 | Schéma : hub BeautyFlow au centre, 5 salons en orbite (noms fictifs ou réels avec accord) | « Une plateforme. Des salons indépendants. » | « BeautyFlow est le cœur du réseau. Autour de lui, chaque salon partenaire possède son application. » | Lignes qui se tracent du hub vers chaque salon, pulsations | zoom sur un salon |
| 15–28 | Deux vitrines côte à côte (salon A en rose, salon B dans une autre couleur) | « Votre identité, vos prestations » | « Chaque salon a ses couleurs, son logo, ses services et ses prix. » | Les palettes changent en morphing, le logo du salon remplace l'autre | — |
| 28–40 | Bulle « client du salon A » qui ne voit que les cartes du salon A ; un cadenas sépare le salon B | « Vos clients ne voient que votre offre » | « Vos clients ne voient que vos prestations et vos offres, jamais celles des autres établissements. Vos données restent les vôtres. » | Cadenas qui se ferme avec effet de verre | balayage |
| 40–52 | Carte de prix animée (motion design, **pas** de capture de `/admin/subscription`) : « 5 000 F / mois » au centre, interrupteur « Mensuel ⇄ 1 an » | « 5 000 F/mois » → « 50 000 F/an » · badge « 2 mois offerts » | « Un abonnement unique : 5 000 francs par mois. Ou choisissez l'année à 50 000 francs : douze mois pour le prix de dix. Toutes les fonctionnalités incluses. » | Le prix se compose chiffre par chiffre en doré ; l'interrupteur bascule sur « 1 an », « 60 000 F » apparaît barré et se transforme en « 50 000 F », le badge doré « 2 mois offerts » rebondit | — |
| 52–60 | Fin | « Devenez salon partenaire — salonafrique.net » | « Rejoignez le réseau BeautyFlow. » | Carte de fin | — |

> Offre validée : **5 000 F/mois** au mois, ou **50 000 F/an** (2 mois offerts). La page `/admin/subscription` affiche encore 4 formules différentes (code non aligné) : ne pas la filmer tant qu'elle n'est pas mise à jour.

**Rappel de l'offre dans les autres vidéos** : V1 (carte de fin) et toutes les cartes de fin des vidéos V3 à V10 peuvent porter la mention discrète « À partir de 5 000 F/mois — salonafrique.net ».

---

## V3 — « L'application de votre salon » (exemple : Kadyshop)

- **Objectif pédagogique** : montrer ce que voit un client sur la vitrine d'un salon.
- **Objectif commercial** : prouver qu'un salon obtient une vraie « app » à son image sans développement.
- **Public** : gérants + clients finaux (réseaux sociaux).
- **Durée** : 90 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–12 | iPhone : scan d'un **QR code** (bouton « Partager mon salon ») | « Un lien. Un QR code. » | « Vos clientes vous trouvent grâce à un simple lien ou un QR code. » | QR qui se dessine module par module, flash de scan | zoom dans l'iPhone |
| 12–26 | **Écran : `/showcase/<kadyshop>`** hero + cube | « Kadyshop » | « Voici Kadyshop, sur BeautyFlow : son logo, ses couleurs, ses photos. » | Scroll vertical fluide, cube 3D qui tourne | — |
| 26–40 | Onglets **Services** → **Équipe** → **Avis** → **Galerie** | Prix et durées en surimpression | « Services avec prix et durée, l'équipe, les avis des clientes, la galerie. » | Onglet actif souligné qui glisse, cartes qui s'empilent | — |
| 40–52 | Boutons « Prendre un ticket » et « Réserver » | « Ticket ou rendez-vous ? » | « En un geste, la cliente prend un ticket ou réserve un rendez-vous. » | Les deux boutons pulsent puis se séparent en deux chemins | — |
| 52–64 | **Écran : `/gift-cards/tenant/<slug>`** | « Cartes cadeaux » | « Elle peut aussi offrir une carte cadeau à une proche. » | Carte cadeau qui se retourne en 3D | — |
| 64–76 | **Écran : `/showcase/<slug>/gallery`** produits + panier | « Boutique » | « Et commander les produits du salon, avec code promo. » | Produit qui vole dans le panier, compteur +1 | — |
| 76–84 | **Écran : `/admin/settings`** onglet Branding + aperçu | « Personnalisable par le salon » | « Tout est personnalisable depuis votre espace : couleurs, logo, textes et images. » | Sélecteur de couleur qui repeint la vitrine en direct | — |
| 84–90 | Fin | « Votre salon, votre application » | « Kadyshop, propulsé par BeautyFlow. » | Logo Kadyshop + « propulsé par BeautyFlow » | — |

> Prérequis : accord de Kadyshop et confirmation de son slug ; captures sur une copie locale de démonstration.

---

## V4 — « Les rendez-vous, sans téléphone ni cahier »

- **Objectif pédagogique** : parcours de réservation client + traitement côté salon + rappels.
- **Objectif commercial** : réduire les oublis et les appels, remplir l'agenda.
- **Public** : gérants, réceptionnistes.
- **Durée** : 70 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–10 | Agenda papier raturé, téléphone qui sonne | « Fini les oublis » | « Un agenda papier, des appels manqués, des clientes qui oublient… » | Papier qui se froisse et se transforme en écran | morph |
| 10–30 | iPhone : **`BookingPage`** étapes Service → Date → Créneau → Coordonnées → Récapitulatif | Barre de progression 1→5 | « Sur votre application, la cliente choisit son service, sa date, puis un créneau disponible, et confirme en quelques secondes. » | Barre de progression qui se remplit, créneaux qui s'allument | — |
| 30–36 | **`BookingSuccessPage`** | « Réservation confirmée ! » | — | Confettis roses discrets, coche animée | — |
| 36–46 | Notification push sur MacBook / téléphone du salon | « Nouveau rendez-vous » | « Le salon est notifié immédiatement. » | Notification qui glisse du haut | zoom arrière |
| 46–58 | **`AdminAppointmentsPage`** calendrier + changement de statut | « Confirmer · Terminer · Annuler » | « Vous confirmez en un clic ; la cliente reçoit la confirmation. » | Badge de statut qui change de couleur | — |
| 58–65 | Deux notifications de rappel : « Demain » et « Dans 1 heure » | « Rappels automatiques 24 h et 1 h » | « Et BeautyFlow lui envoie un rappel la veille et une heure avant. » | Horloge qui tourne | — |
| 65–70 | Fin | « Moins d'oublis, plus de clientes » | — | Carte de fin | — |

---

## V5 — « Tickets et file d'attente intelligente »

- **Objectif pédagogique** : du ticket mobile à l'appel vocal sur l'écran TV.
- **Objectif commercial** : effet « waouh », modernité, fluidité de la salle d'attente.
- **Public** : salons à forte affluence sans rendez-vous (coiffure, barbershop).
- **Durée** : 75 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–12 | Salle d'attente stylisée pleine | « Qui est le prochain ? » | « Une salle d'attente pleine, des clients qui s'impatientent… » | Silhouettes en flat design | — |
| 12–24 | iPhone : vitrine → **« Prendre un ticket »** → modal « Ticket pris ! » numéro géant | « N° 24 » | « Avec BeautyFlow, le client prend son ticket depuis son téléphone. » | Numéro qui compte de 1 à 24 et se fige | — |
| 24–34 | **`/tickets`** suivi de la position | « Suivez votre tour en direct » | « Il suit sa position et peut même attendre à l'extérieur. » | Liste qui se décale vers le haut | — |
| 34–48 | **`AdminTicketQueuePage`** : bouton **Appeler** | « Appeler · Démarrer · Terminer » | « Au salon, il suffit d'appeler le ticket suivant… » | Clic avec onde, ligne qui passe au statut « appelé » | coupe sur TV |
| 48–60 | Écran TV **`PublicDisplayPage`** « EN COURS D'APPEL » + forme d'onde audio | « Ticket N° 24 — Place 2 » (annonce réelle de l'app : « Le ticket numéro 24 est appelé à la place numéro 2. Merci de vous présenter à la place 2. ») | (son de l'annonce vocale réelle) « …et l'annonce vocale l'invite à s'installer. » | Onde sonore animée, numéro qui pulse | — |
| 60–68 | Notification « C'est bientôt votre tour » | — | « Le client suivant est prévenu automatiquement. » | Notification push | — |
| 68–75 | Fin | « Une file d'attente fluide » | — | Carte de fin | — |

---

## V6 — « L'encaissement simplifié »

- **Objectif pédagogique** : montrer la caisse : prestation, produits, moyens de paiement, monnaie, reçu.
- **Objectif commercial** : fiabilité financière, fin des erreurs de caisse, adapté au mobile money.
- **Public** : gérants, caissiers.
- **Durée** : 70 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–14 | Tablette : **`CashierPage`** « Prestations terminées à encaisser » | « Tout arrive en caisse » | « Les prestations terminées, les rendez-vous et les commandes arrivent directement en caisse. » | Cartes qui tombent dans la liste | zoom |
| 14–28 | Choix du moyen de paiement | « Espèces · Carte · Wave · Orange Money · Moov Money » | « Espèces, carte, Wave, Orange Money ou Moov Money : choisissez le moyen de paiement. » | Pastilles qui s'allument tour à tour | — |
| 28–40 | Saisie « montant reçu » → monnaie calculée | « Monnaie à rendre : 1 500 FCFA » | « Saisissez le montant reçu, BeautyFlow calcule la monnaie. » | Compteur numérique qui roule | — |
| 40–50 | Vente de produits : panier caisse, message « Stock insuffisant » évité | « Vente de produits » | « Ajoutez des produits : le stock se met à jour tout seul. » | Produit + quantité, jauge de stock qui baisse | — |
| 50–60 | **Reçu PDF** qui sort | « Reçu n° … » | « Validez : le reçu est prêt. » | Ticket de caisse qui s'imprime vers le bas | — |
| 60–66 | Historique + « CA par employé » + bouton Excel | « Suivi et export » | « Historique, chiffre d'affaires par employé et export Excel. » | Barres qui montent | — |
| 66–70 | Fin | « Une caisse juste, chaque jour » | — | Carte de fin | — |

> Formulation obligatoire : « enregistrer un paiement Wave / Orange Money », jamais « payer en ligne ».

---

## V7 — « Les cartes cadeaux »

- **Objectif pédagogique** : création côté client, validation et utilisation côté salon.
- **Objectif commercial** : nouvelle source de revenus, fêtes et occasions.
- **Public** : gérants ; clients finaux (version courte réseaux sociaux).
- **Durée** : 60 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–10 | Emojis d'occasions qui flottent (🎂 💍 👶 🎓 🎄) | « Une occasion à fêter ? » | « Anniversaire, mariage, naissance, Noël… » | Flottement doux | — |
| 10–26 | iPhone : **`GiftCardPublic`** formulaire + aperçu en direct | « Montant · Destinataire · Message » | « Depuis l'application du salon, vos clients créent une carte cadeau personnalisée. » | L'aperçu se met à jour pendant la saisie | — |
| 26–34 | Partage WhatsApp + PDF | « Partagez en un clic » | « Ils la téléchargent ou la partagent sur WhatsApp. » | Carte qui vole vers l'icône WhatsApp | — |
| 34–50 | MacBook : **`GiftCards`** admin, statuts en frise | « En attente → Payée → Validée → Livrée → Utilisée » | « Au salon, vous encaissez, validez, livrez, puis marquez la carte comme utilisée. » | Frise de statuts qui progresse avec badges | — |
| 50–56 | Vue grille des cartes | « Tout est tracé » | « Chaque carte est suivie. » | Grille ↔ tableau | — |
| 56–60 | Fin | « Offrez la beauté » | — | Carte de fin | — |

---

## V8 — « Connaître et fidéliser vos clients »

- **Objectif pédagogique** : base clients, fiche 360°, fidélité.
- **Objectif commercial** : augmenter la récurrence et le panier moyen.
- **Public** : gérants.
- **Durée** : 65 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–14 | **`AdminClientsPage`** recherche | « Toute votre clientèle » | « Toutes vos clientes, au même endroit, retrouvées en une seconde. » | Frappe dans la recherche, liste filtrée | zoom sur une ligne |
| 14–34 | **`ClientDetailPage`** onglets Visites → Tickets → Achats → Notes internes → Fidélité | « Fiche cliente 360° » | « Historique des visites, achats, notes internes, points de fidélité et cartes cadeaux. » | Onglets qui défilent, cartes qui se superposent en 3D | — |
| 34–48 | **`AdminLoyaltyPage`** paliers + récompenses | « Paliers · Récompenses » | « Créez votre programme de fidélité : règles, paliers et récompenses. » | Jauge de points qui se remplit, médaille qui passe de bronze à or | — |
| 48–58 | iPhone : **`ClientDashboard`** points + offres | « Côté cliente » | « La cliente voit ses points et ses offres dans son espace. » | Points qui comptent | — |
| 58–65 | Fin + export Excel | « Une relation durable » | — | Carte de fin | — |

---

## V9 — « Produits et stocks maîtrisés »

- **Objectif pédagogique** : catalogue, inventaire, alertes, vente.
- **Objectif commercial** : éviter les ruptures, vendre plus de produits.
- **Public** : gérants de salons avec revente de produits.
- **Durée** : 60 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–16 | **`AdminProductFormPage`** | « Ajoutez vos produits » | « Ajoutez vos produits : référence, catégorie, prix d'achat et de vente, quantité, image. » | Champs qui se remplissent | — |
| 16–32 | **`ProductsPage`** inventaire + stats par catégorie | « Stock bas · Rupture » | « L'inventaire vous signale les produits en stock bas ou en rupture. » | Badges jaune / rouge qui clignotent une fois | — |
| 32–44 | Caisse : vente → stock décrémenté | « Mise à jour automatique » | « Chaque vente met le stock à jour automatiquement. » | Jauge qui baisse | — |
| 44–54 | Vitrine : boutique + panier | « Vendez aussi en ligne » | « Vos produits sont aussi visibles sur votre application, avec panier et codes promo. » | Produit dans le panier | — |
| 54–60 | Fin | « Zéro rupture surprise » | — | Carte de fin | — |

---

## V10 — « Statistiques et performances »

- **Objectif pédagogique** : lire les tableaux de bord salon et employé.
- **Objectif commercial** : piloter par les chiffres, motiver l'équipe.
- **Public** : gérants, managers.
- **Durée** : 65 s.

| T | Écran / visuel | Texte | Narration | Animation | ➜ |
|---|---|---|---|---|---|
| 0–3 | Intro | — | — | Logo | — |
| 3–16 | **`AdminDashboard`** KPIs | « Clients · Revenus · RDV · Note » | « En un coup d'œil : clients, revenus, rendez-vous à venir et note moyenne. » | Chiffres qui roulent, cartes qui montent | — |
| 16–34 | **`AnalyticsPage`** : CA, services demandés, heures de pointe, moyens de paiement | Titres des graphiques | « L'analytique révèle vos services stars, vos heures de pointe et la répartition des paiements. » | Courbes qui se tracent, barres qui poussent, camembert qui s'ouvre | — |
| 34–46 | Performance par employé + meilleurs clients | « Performance par employé » | « Suivez la performance de chaque membre de l'équipe. » | Classement qui se réordonne | — |
| 46–56 | iPhone : **`EmployeeDashboard`** top 5 et classement | « Top 5 du mois » | « Vos employés voient leur classement du mois : une vraie source de motivation. » | Podium 3D léger | — |
| 56–60 | Bouton Export CSV | « Exportez » | — | Fichier qui s'envole | — |
| 60–65 | Fin | « Pilotez votre salon avec BeautyFlow » | — | Carte de fin | — |

---

## Ordre de production conseillé

1. **V5 Tickets** (le plus spectaculaire, valide toute la chaîne technique : maquettes, voix, son d'annonce).
2. V1 Institutionnelle (réutilise des plans de toutes les autres → à finaliser en dernier, mais storyboard prêt).
3. V6 Caisse, V3 Vitrine Kadyshop, V4 RDV.
4. V7, V8, V9, V10, V2.

Déclinaisons possibles à coût marginal (mêmes compositions, autre format) : versions 9:16 (1080×1920) de 20–30 s pour WhatsApp / TikTok / Reels.
