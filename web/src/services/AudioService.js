// /src/services/AudioService.js
//
// Annonce vocale des tickets (« Ticket numéro 12, place numéro 3 »).
//
// Contraintes des téléphones :
// - iPhone (Safari) : la synthèse vocale et l'AudioContext restent muets tant
//   qu'ils n'ont pas été lancés une première fois PENDANT un toucher. On les
//   « déverrouille » donc au premier toucher/clic de la page (unlock), puis
//   chaque appel peut parler même après une requête réseau.
// - Android (Chrome) : le moteur reste parfois en pause ; on appelle resume()
//   avant de parler. Les voix arrivent en différé (onvoiceschanged).
// - Sur téléphone, une annonce découpée en plusieurs morceaux laisse de longs
//   blancs : on lit une seule phrase. Les morceaux restent utilisés sur
//   ordinateur (voix Windows qui avalent le dernier chiffre).
// - Plusieurs appels rapprochés sont mis en file : aucun n'est perdu et ils ne
//   se chevauchent pas.

/** Numéros enregistrés avec la voix Alimata (public/annonces). */
const VOICE_MAX_TICKET = 150;
const VOICE_MAX_PLACE = 20;
/** Chaque appel : la phrase est dite 2 fois (le bouton Répéter en rajoute). */
const ANNOUNCE_TIMES = 2;
const PAUSE_BETWEEN_MS = 900;

const isMobileDevice = () => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const iPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || iPadOs;
};

class AudioService {
  constructor() {
    this.audioContext = null;
    this.isInitialized = false;
    this.audioCache = {};
    this.voices = [];
    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.isSpeaking = false;
    this.unlocked = false;
    this.queue = Promise.resolve();
    this.isMobile = isMobileDevice();

    if (this.synth) {
      this.voices = this.synth.getVoices() || [];
      // Les voix arrivent souvent après le chargement (Android, Chrome)
      this.synth.addEventListener?.('voiceschanged', () => {
        this.voices = this.synth.getVoices() || [];
      });
    }

    // Déverrouillage à chaque geste de l'utilisateur, n'importe où sur la page
    // (iOS re-suspend l'audio quand l'appli passe en arrière-plan ; le
    // déverrouillage suivant est quasi gratuit).
    if (typeof document !== 'undefined') {
      const onGesture = () => this.unlock();
      ['touchend', 'pointerdown', 'click', 'keydown'].forEach((evt) =>
        document.addEventListener(evt, onGesture, true)
      );
    }
  }

  /**
   * À appeler SYNCHRONEMENT dans un gestionnaire de clic/toucher (avant tout
   * await) : autorise ensuite le son et la voix sur iPhone et Android.
   */
  unlock() {
    try {
      if (!this.audioContext) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) this.audioContext = new Ctx();
      }
      if (this.audioContext?.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
      // Petit son muet : nécessaire sur iOS pour libérer la sortie audio
      if (this.audioContext) {
        const buffer = this.audioContext.createBuffer(1, 1, 22050);
        const src = this.audioContext.createBufferSource();
        src.buffer = buffer;
        src.connect(this.audioContext.destination);
        src.start(0);
      }
      if (this.synth && !this.unlocked) {
        // Phrase vide lancée pendant le geste : débloque la synthèse sur iOS
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        u.lang = 'fr-FR';
        this.synth.speak(u);
      }
      this.synth?.resume?.();
      this.unlocked = true;
    } catch (error) {
      console.debug('Déverrouillage audio impossible :', error);
    }
  }

  async initialize() {
    if (this.isInitialized) return;

    try {
      if (this.synth && this.voices.length === 0) {
        // Timeout : onvoiceschanged ne se déclenche pas toujours (iOS)
        this.voices = await Promise.race([
          this.getVoices(),
          new Promise((resolve) => setTimeout(() => resolve(this.synth.getVoices() || []), 1500)),
        ]);
      }

      if (!this.audioContext) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) this.audioContext = new Ctx();
      }
      if (this.audioContext?.state === 'suspended') {
        // Sans geste utilisateur, peut rester suspendu : unlock() s'en charge
        this.audioContext.resume().catch(() => {});
      }

      this.isInitialized = true;
    } catch (error) {
      console.error("Erreur d'initialisation audio:", error);
    }
  }

  getVoices() {
    return new Promise((resolve) => {
      const existing = this.synth.getVoices();
      if (existing && existing.length > 0) {
        resolve(existing);
        return;
      }
      const handler = () => {
        this.synth.removeEventListener?.('voiceschanged', handler);
        resolve(this.synth.getVoices());
      };
      this.synth.addEventListener?.('voiceschanged', handler);
    });
  }

  async loadAudio(url) {
    if (this.audioCache[url]) {
      return this.audioCache[url];
    }

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const arrayBuffer = await response.arrayBuffer();
      // Forme « callback » : seule acceptée par les anciens Safari
      const audioBuffer = await new Promise((resolve, reject) =>
        this.audioContext.decodeAudioData(arrayBuffer, resolve, reject)
      );
      this.audioCache[url] = audioBuffer;
      return audioBuffer;
    } catch (error) {
      console.error('Erreur de chargement audio:', error);
      return null;
    }
  }

  // « Ding-dong » court (environ 1,2 s), fabriqué par le navigateur : il ne
  // peut pas sonner plus longtemps, et ne dépend d'aucun fichier. L'ancien
  // fichier notification.mp3 durait 6 s et donnait l'impression d'une cloche
  // qui ne s'arrête plus.
  playChime() {
    return new Promise((resolve) => {
      const ctx = this.audioContext;
      if (!ctx || ctx.state !== 'running') {
        this.playChimeFile().then(resolve);
        return;
      }
      try {
        const t0 = ctx.currentTime + 0.02;
        const out = ctx.createGain();
        out.gain.value = 0.35;
        out.connect(ctx.destination);
        // mi puis do, comme les annonces de gare / de caisse
        [[659.25, 0], [523.25, 0.4]].forEach(([freq, at]) => {
          [1, 2].forEach((harmonic) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq * harmonic;
            const vol = harmonic === 1 ? 0.8 : 0.2;
            g.gain.setValueAtTime(0.0001, t0 + at);
            g.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + 0.85);
            osc.connect(g);
            g.connect(out);
            osc.start(t0 + at);
            osc.stop(t0 + at + 0.9);
          });
        });
        setTimeout(resolve, 1350);
      } catch {
        this.playChimeFile().then(resolve);
      }
    });
  }

  // Repli sans AudioContext : début du fichier, coupé à 1,2 s au plus.
  playChimeFile() {
    return new Promise((resolve) => {
      try {
        const audio = new Audio('/notification.mp3');
        const end = () => {
          audio.pause();
          resolve();
        };
        audio.onended = resolve;
        audio.onerror = resolve;
        audio.play().catch(resolve);
        setTimeout(end, 1200);
      } catch {
        resolve();
      }
    });
  }

  async playNotification() {
    try {
      await this.initialize();
      await this.playChime();
    } catch (error) {
      console.debug('Erreur notification:', error);
    }
  }

  playBeep() {
    try {
      const ctx = this.audioContext;
      if (!ctx) return;

      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.frequency.value = 800;
      osc1.type = 'sine';
      gain1.gain.setValueAtTime(0.3, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.2);
    } catch (e) {
      console.debug('Audio play error:', e);
    }
  }

  // Meilleure voix française disponible (iPhone : Amélie/Thomas ; Android :
  // Google français ; Windows : Hortense/Denise ; Mac : Thomas/Amélie).
  pickFrenchVoice() {
    const french = this.voices.filter((v) => (v.lang || '').toLowerCase().replace('_', '-').startsWith('fr'));
    if (french.length === 0) return null;
    const score = (v) => {
      const name = v.name.toLowerCase();
      const lang = (v.lang || '').toLowerCase().replace('_', '-');
      let s = 0;
      if (lang === 'fr-fr') s += 4;
      if (/google|natural|neural|premium|enhanced|améliorée/.test(name)) s += 3;
      if (/amélie|amelie|thomas|audrey|denise|hortense|julie/.test(name)) s += 2;
      if (v.localService) s += 1; // voix locale : démarre plus vite, marche hors ligne
      return s;
    };
    return [...french].sort((a, b) => score(b) - score(a))[0];
  }

  buildUtterance(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    // Sur téléphone, un débit légèrement plus lent reste clair dans un salon
    utterance.rate = this.isMobile ? 0.9 : 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voice = this.pickFrenchVoice();
    if (voice) utterance.voice = voice;
    return utterance;
  }

  // Repli (numéro non enregistré) : une seule phrase, comme une caissière.
  // Sur ordinateur, le dernier chiffre est lu seul et plus lentement, sinon
  // certaines voix Windows avalent le « un » de « place numéro 1 ».
  buildTicketParts(ticketNumber, employeeNumber) {
    if (this.isMobile) {
      return [{ text: `Le ticket numéro ${ticketNumber} est appelé à la place numéro ${employeeNumber}, s'il vous plaît. Merci !` }];
    }
    return [
      { text: `Le ticket numéro ${ticketNumber} est appelé à la place numéro` },
      { text: String(employeeNumber), rate: 0.75 },
      { text: "s'il vous plaît. Merci !" },
    ];
  }

  // Lit les morceaux l'un après l'autre ; se résout à la fin du dernier.
  speakParts(parts) {
    return new Promise((resolve) => {
      if (!this.synth || parts.length === 0) {
        resolve();
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(safety);
        resolve();
      };
      // Filet de sécurité : onend ne se déclenche pas toujours (iOS, Android)
      const totalChars = parts.reduce((n, p) => n + p.text.length, 0);
      const safety = setTimeout(finish, 4000 + totalChars * 120);

      this.synth.resume?.();
      parts.forEach((part, i) => {
        const u = this.buildUtterance(part.text);
        if (part.rate) u.rate = part.rate;
        if (i === parts.length - 1) {
          u.onend = finish;
          u.onerror = finish;
        }
        this.synth.speak(u);
      });
    });
  }

  // ── Voix Alimata (mêmes réglages ElevenLabs que les tutoriels) ────────────
  // public/annonces : ticket-1..150.mp3 (« Le ticket numéro N est appelé ») et
  // place-1..20.mp3 (« à la place numéro P, s'il vous plaît. Merci ! »).
  // Les deux morceaux ont été enregistrés comme une seule phrase (intonation de
  // milieu de phrase) : collés bout à bout, on entend une caissière qui parle.
  // Renvoie null si un numéro n'a pas d'enregistrement : on utilise alors la
  // voix de synthèse.
  async loadVoiceClips(ticketNumber, employeeNumber) {
    const t = Number(ticketNumber);
    const p = Number(employeeNumber);
    if (!Number.isInteger(t) || t < 1 || t > VOICE_MAX_TICKET) return null;
    if (!Number.isInteger(p) || p < 1 || p > VOICE_MAX_PLACE) return null;
    const urls = [`/annonces/ticket-${t}.mp3`, `/annonces/place-${p}.mp3`];
    try {
      if (this.audioContext && this.audioContext.state === 'running') {
        const buffers = await Promise.all(urls.map((u) => this.loadAudio(u)));
        if (buffers.every(Boolean)) return { buffers };
      }
      // AudioContext indisponible : lecture par éléments <audio>
      return { urls };
    } catch {
      return null;
    }
  }

  // Début et fin de la parole dans un enregistrement (on retire les blancs
  // qu'ElevenLabs laisse avant et après, sinon on entend un trou au milieu).
  trimBounds(buffer) {
    const d = buffer.getChannelData(0);
    const sr = buffer.sampleRate;
    const th = 0.02;
    let a = 0;
    let b = d.length - 1;
    while (a < d.length && Math.abs(d[a]) < th) a++;
    while (b > a && Math.abs(d[b]) < th) b--;
    const start = Math.max(0, a - Math.round(0.03 * sr)) / sr;
    const end = Math.min(d.length, b + Math.round(0.08 * sr)) / sr;
    return end > start ? { start, duration: end - start } : { start: 0, duration: buffer.duration };
  }

  // Joue les morceaux bout à bout, calés sur l'horloge audio (pas de trou).
  // Renvoie false si la lecture est impossible (on passe alors à la synthèse).
  async playClips({ buffers, urls }) {
    try {
      if (buffers) {
        const ctx = this.audioContext;
        let at = ctx.currentTime + 0.03;
        buffers.forEach((buffer, i) => {
          const { start, duration } = this.trimBounds(buffer);
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          src.connect(ctx.destination);
          src.start(at, start, duration);
          at += duration + (i < buffers.length - 1 ? 0.04 : 0);
        });
        const waitMs = (at - ctx.currentTime) * 1000 + 100;
        await new Promise((r) => setTimeout(r, waitMs));
        return true;
      }
      for (const url of urls) {
        const audio = new Audio(url);
        await new Promise((resolve, reject) => {
          audio.onended = resolve;
          audio.onerror = reject;
          audio.play().catch(reject);
          setTimeout(resolve, 8000);
        });
      }
      return true;
    } catch (error) {
      console.debug('Voix enregistrée indisponible, synthèse utilisée :', error);
      return false;
    }
  }

  // Met une tâche audio dans la file : les annonces passent l'une après l'autre.
  enqueue(task) {
    const run = this.queue.then(task, task);
    this.queue = run.catch(() => {});
    return run;
  }

  // Annonce : un « ding-dong » court, PUIS la dame annonce le ticket.
  // Même ordre sur téléphone et ordinateur : la voix n'est jamais couverte
  // par la cloche.
  announceTicket(ticketNumber, employeeNumber) {
    return this.enqueue(async () => {
      try {
        await this.initialize();
        // Enregistrements d'Alimata préchargés pendant la cloche
        const clipsPromise = this.loadVoiceClips(ticketNumber, employeeNumber);
        await this.playNotification();
        const clips = await clipsPromise;
        // La phrase est dite deux fois, avec une courte pause, comme une
        // caissière qui s'assure d'être entendue.
        for (let i = 0; i < ANNOUNCE_TIMES; i++) {
          if (i > 0) await new Promise((r) => setTimeout(r, PAUSE_BETWEEN_MS));
          if (clips && (await this.playClips(clips))) continue;
          // Repli : voix de synthèse de l'appareil
          if (!this.synth) return;
          await this.speakParts(this.buildTicketParts(ticketNumber, employeeNumber));
        }
      } catch (error) {
        console.error("Erreur d'annonce vocale:", error);
      }
    });
  }

  // Version simple : bip puis voix (sans chevauchement)
  announceTicketSimple(ticketNumber, employeeNumber) {
    return this.enqueue(async () => {
      try {
        await this.initialize();
        await this.playNotification();
        if (this.synth) {
          await this.speakParts(this.buildTicketParts(ticketNumber, employeeNumber));
        }
      } catch (error) {
        console.error("Erreur d'annonce vocale:", error);
      }
    });
  }
}

export const audioService = new AudioService();
