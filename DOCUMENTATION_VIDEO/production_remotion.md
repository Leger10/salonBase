# Production avec Remotion — étude et architecture proposée

> **État au 01/12/2026** : le studio existe dans `studio-video/` (Remotion 4.0.540) et la vidéo pilote **V5 Tickets** est montée.
> - Écrans : **reconstitués en React** à l'identique de l'application (mêmes couleurs, polices, libellés, statuts), avec le salon **Kadyshop** et des clientes fictives. Aucune capture de la base réelle, aucune donnée personnelle.
> - Voix off : **provisoire**, synthèse Windows « Hortense » (fr-FR, féminine), générée depuis `narration.json`. À remplacer par la voix définitive sans toucher aux scènes (`npm run voice` recale tout).
> - Musique : aucune pour l'instant (piste sous licence à fournir).
> - Commandes : `npm run studio` (aperçu), `npm run voice` (voix), `npm run render:v05` (MP4).

## 1. Faisabilité : Remotion est adapté

| Besoin | Réponse Remotion |
|---|---|
| Vidéos en React | Chaque vidéo = une `<Composition>` React ; on réutilise Tailwind, lucide-react, Recharts et même des composants de l'app. |
| MP4 Full HD | `npx remotion render <id> out/v5.mp4` → H.264, 1920×1080, 30 i/s. |
| Synchro voix off | Durées de scènes calculées à partir des fichiers audio (`calculateMetadata` + `getAudioDurationInSeconds` / `parseMedia`). |
| Animations fluides | `spring()`, `interpolate()`, `<Sequence>`, `@remotion/transitions` (fondu, glissement, wipe), `@remotion/three` pour la 3D légère. |
| Réutilisation | Bibliothèque de composants partagés + données de scènes en JSON. |
| Prévisualisation | Remotion Studio (navigateur) avec timeline et paramètres modifiables. |

**Licence** : Remotion est gratuit pour un particulier ou une entreprise de 3 personnes maximum ; au-delà, une licence entreprise payante est requise. À vérifier selon votre structure.

**Environnement** : Node 24 est déjà présent sur la machine. Remotion télécharge son propre Chrome headless au premier rendu (environ 100 Mo, il faudra votre accord).

## 2. Où placer le studio (sans toucher l'application)

Un dossier **séparé** à la racine, hors du workspace `web` :

```
SalonStore/
├─ web/                      ← application (inchangée)
├─ DOCUMENTATION_VIDEO/      ← ce dossier
└─ studio-video/             ← nouveau projet Remotion indépendant (package.json propre)
   ├─ src/
   │  ├─ Root.tsx                    // enregistre les 10 compositions
   │  ├─ brand/
   │  │  ├─ tokens.ts                // couleurs, typos, rayons (copiés de web/src/index.css)
   │  │  ├─ fonts.ts                 // Outfit + Plus Jakarta Sans (@remotion/google-fonts)
   │  │  └─ Logo.tsx                 // logo animé (tracé du S, feuilles, texte)
   │  ├─ components/                 // briques réutilisables
   │  │  ├─ devices/ (MacBook, IPhone, Tablet, TvScreen, BrowserWindow)
   │  │  ├─ ScreenShot.tsx           // capture réelle + zoom/pan caméra
   │  │  ├─ Cursor.tsx / TapRipple.tsx
   │  │  ├─ KineticTitle.tsx         // textes dynamiques (mot par mot)
   │  │  ├─ Counter.tsx              // chiffres qui roulent (FCFA)
   │  │  ├─ IconOrbit.tsx            // icônes du logo animées
   │  │  ├─ PushNotification.tsx
   │  │  ├─ StatusTimeline.tsx       // frise de statuts (tickets, cartes cadeaux)
   │  │  ├─ Subtitle.tsx             // sous-titres synchronisés
   │  │  ├─ Intro.tsx / Outro.tsx    // ouverture et carte de fin communes
   │  │  └─ transitions.ts           // presets (fondu, wipe rose, zoom-through)
   │  ├─ videos/
   │  │  ├─ v01-institutionnelle/ { index.tsx, scenes.ts }
   │  │  ├─ v02-reseau/ … v10-statistiques/
   │  └─ lib/ (timing.ts, audio.ts)
   ├─ public/
   │  ├─ screens/   // captures PNG 2× de l'application (démo locale)
   │  ├─ voice/     // narration v05_s03.mp3 …
   │  ├─ music/ sfx/   // + ticket.mp3, success.mp3 issus de web/public
   │  └─ brand/     // logo PNG/SVG
   ├─ scripts/
   │  ├─ capture-screens.mjs   // Playwright : captures automatiques sur l'app locale
   │  └─ generate-voice.mjs    // TTS → mp3 par scène
   └─ out/          // MP4 rendus (ignoré par git)
```

## 3. Modèle « une vidéo = une liste de scènes »

Chaque `scenes.ts` décrit la vidéo, le code d'animation est mutualisé :

```ts
export const scenes: Scene[] = [
  { id: 's1', type: 'intro' },
  { id: 's2', type: 'device', device: 'iphone', screen: 'showcase-ticket.png',
    camera: [{ at: 0, zoom: 1 }, { at: 0.6, zoom: 1.35, focus: [0.5, 0.7] }],
    title: 'Prenez votre ticket', voice: 'v05_s02.mp3' },
  { id: 's3', type: 'tv', screen: 'public-display.png', sfx: 'ticket.mp3', voice: 'v05_s03.mp3' },
  { id: 's9', type: 'outro', cta: 'salonafrique.net' },
];
```

La durée de chaque scène = durée de son fichier voix + marge ; la vidéo entière se recalcule si on change un texte.

## 4. Chaîne de production

1. **Base de démonstration locale** : démarrer MySQL (XAMPP), créer une base `SalonBase_demo` avec 2–3 salons fictifs (dont un « Kadyshop » de démo si accord), services, employés, clients, tickets. **Aucune donnée de production.**
2. **Captures** : `capture-screens.mjs` (Playwright) se connecte avec des comptes de démo, ouvre chaque route listée dans les storyboards, capture en 2× (desktop 1440×900, mobile 390×844, TV 1920×1080). Option : courtes séquences vidéo d'interaction (`recordVideo`) pour les plans « vivants ».
3. **Voix off féminine FR** : textes de narration extraits des storyboards → TTS. Options :
   - ElevenLabs (rendu le plus naturel, payant) ;
   - Azure Neural TTS (voix `fr-FR-DeniseNeural` / `VivienneMultilingual`, très bon rapport qualité/prix) ;
   - voix humaine professionnelle (meilleur résultat, enregistrée scène par scène).
   Les clés API restent dans un `.env` local du studio, jamais commitées.
4. **Musique** : piste libre de droits (licence à fournir) ; sons de l'app réutilisés (`web/public/ticket.mp3`, `sounds/success.mp3`, `sounds/Annonce.mp3`).
5. **Rendu** : `npm run render:all` → `out/v01.mp4 … v10.mp4` (1920×1080, H.264, CRF 18). Variante 9:16 par simple changement de composition.

## 5. Estimation

| Étape | Charge indicative |
|---|---|
| Socle studio (tokens, logo animé, devices, intro/outro, transitions) | 1 session de travail |
| Base démo + script de captures | 1 session |
| V5 (pilote) avec voix et musique | 1 session |
| Les 9 autres vidéos | 3–4 sessions (réutilisation forte) |

## 6. Décisions à valider avant de démarrer

1. Emplacement `studio-video/` à la racine du dépôt (ou dépôt séparé ?).
2. Fournisseur de voix off (ElevenLabs, Azure, voix humaine).
3. Accord et slug de **Kadyshop**, ou salon de démonstration fictif.
4. Démarrage de MySQL local + base de démonstration dédiée.
5. Musique : piste fournie par vous, ou bibliothèque libre de droits.
6. ~~Prix à afficher~~ → validé : **5 000 F/mois** ou **50 000 F/an** (2 mois offerts).
7. Vidéo pilote : V5 Tickets (recommandé).
