// /src/hooks/useAudioAnnouncement.js
import { useCallback, useEffect, useRef, useState } from 'react';
import { audioService } from '@/services/AudioService';

export const useAudioAnnouncement = () => {
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const pending = useRef(0);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    audioService
      .initialize()
      .then(() => isMounted.current && setIsReady(true))
      .catch((error) => console.error("Erreur d'initialisation audio:", error));

    return () => {
      isMounted.current = false;
    };
  }, []);

  /**
   * Annonce un ticket. Les annonces rapprochées sont mises en file (aucune
   * n'est perdue). À appeler depuis un clic : on déverrouille d'abord l'audio
   * de façon synchrone, ce qu'exigent l'iPhone et certains Android.
   */
  const announceTicket = useCallback((ticketNumber, employeeNumber) => {
    audioService.unlock();
    pending.current += 1;
    setIsPlaying(true);
    return audioService
      .announceTicket(ticketNumber, employeeNumber)
      .catch((error) => console.error("Erreur d'annonce:", error))
      .finally(() => {
        pending.current -= 1;
        if (pending.current === 0 && isMounted.current) setIsPlaying(false);
      });
  }, []);

  const playNotificationOnly = useCallback(async () => {
    try {
      await audioService.playNotification();
    } catch (error) {
      console.error('Erreur de notification:', error);
    }
  }, []);

  /** Déverrouille le son dans un gestionnaire de clic (avant tout await). */
  const unlockAudio = useCallback(() => audioService.unlock(), []);

  return {
    isReady,
    isPlaying,
    announceTicket,
    playNotificationOnly,
    unlockAudio,
  };
};
