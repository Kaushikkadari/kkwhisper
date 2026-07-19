'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

export interface AmbienceTrack {
  id: string;
  name: string;
  icon: string;
  url: string;
}

export const AMBIENCE_TRACKS: AmbienceTrack[] = [
  { id: 'off', name: 'Off', icon: '🔇', url: '' },
  { id: 'rain', name: 'Rain', icon: '🌧', url: '/audio/rain.mp3' },
  { id: 'coffee', name: 'Coffee Shop', icon: '☕', url: '/audio/coffee-shop.mp3' },
  { id: 'ocean', name: 'Ocean Waves', icon: '🌊', url: '/audio/ocean-waves.mp3' },
  { id: 'forest', name: 'Forest', icon: '🌲', url: '/audio/forest.mp3' },
  { id: 'fire', name: 'Fireplace', icon: '🔥', url: '/audio/fireplace.mp3' },
  { id: 'wind', name: 'Wind', icon: '🍃', url: '/audio/wind.mp3' },
  { id: 'night', name: 'Night Ambience', icon: '🌙', url: '/audio/night.mp3' },
  { id: 'piano', name: 'Soft Piano', icon: '🎹', url: '/audio/soft-piano.mp3' },
  { id: 'strings', name: 'Ambient Strings', icon: '🎻', url: '/audio/ambient-strings.mp3' }
];

interface AmbienceContextType {
  currentTrack: AmbienceTrack;
  isPlaying: boolean;
  volume: number;
  loop: boolean;
  selectTrack: (trackId: string) => Promise<void>;
  togglePlay: () => Promise<void>;
  setVolume: (vol: number) => void;
  setLoop: (loop: boolean) => void;
}

const AmbienceContext = createContext<AmbienceContextType | undefined>(undefined);

export function AmbienceProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<AmbienceTrack>(AMBIENCE_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolumeState] = useState<number>(0.5);
  const [loop, setLoopState] = useState<boolean>(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const volumeRef = useRef<number>(0.5);
  const loopRef = useRef<boolean>(true);
  const activeTrackRef = useRef<AmbienceTrack>(AMBIENCE_TRACKS[0]);
  const transitioningRef = useRef<boolean>(false);
  const playPromiseRef = useRef<Promise<void> | null>(null);

  // Safe pause to prevent AbortError when play is pending
  const safePause = async () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    
    if (playPromiseRef.current) {
      try {
        await playPromiseRef.current;
      } catch (err) {
        // Ignore play abort errors
      }
      playPromiseRef.current = null;
    }
    
    try {
      audio.pause();
    } catch (err) {
      // Ignore pause failures
    }
  };

  // Load preferences from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Create global audio element
    const audio = new Audio();
    audioRef.current = audio;

    const savedTrackId = localStorage.getItem('selected_ambience_id') || 'off';
    const savedVolume = localStorage.getItem('ambience_volume');
    const savedLoop = localStorage.getItem('ambience_loop');

    const track = AMBIENCE_TRACKS.find(t => t.id === savedTrackId) || AMBIENCE_TRACKS[0];
    const initialVol = savedVolume !== null ? parseFloat(savedVolume) : 0.5;
    const initialLoop = savedLoop !== null ? savedLoop === 'true' : true;

    setCurrentTrack(track);
    activeTrackRef.current = track;
    
    setVolumeState(initialVol);
    volumeRef.current = initialVol;
    
    setLoopState(initialLoop);
    loopRef.current = initialLoop;

    audio.volume = initialVol;
    audio.loop = initialLoop;

    if (track.url) {
      audio.src = track.url;
      audio.load();
    }

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Update loop property
  const setLoop = (val: boolean) => {
    setLoopState(val);
    loopRef.current = val;
    if (audioRef.current) {
      audioRef.current.loop = val;
    }
    localStorage.setItem('ambience_loop', String(val));
  };

  // Update volume property
  const setVolume = (val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    volumeRef.current = clamped;
    if (audioRef.current && !transitioningRef.current) {
      audioRef.current.volume = clamped;
    }
    localStorage.setItem('ambience_volume', String(clamped));
  };

  // Transition helper (crossfade volume)
  const transitionToTrack = async (targetTrack: AmbienceTrack, startPlaying: boolean) => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    transitioningRef.current = true;

    const originalVol = volumeRef.current;

    // 1. Fade out current audio if playing
    if (audio.src && !audio.paused) {
      const startVol = audio.volume;
      const steps = 15;
      const duration = 250; // ms
      for (let i = steps; i >= 0; i--) {
        audio.volume = (startVol * i) / steps;
        await new Promise(r => setTimeout(r, duration / steps));
      }
      await safePause();
    } else {
      await safePause();
    }

    // Update track state
    setCurrentTrack(targetTrack);
    activeTrackRef.current = targetTrack;
    localStorage.setItem('selected_ambience_id', targetTrack.id);

    if (!targetTrack.url) {
      audio.src = '';
      setIsPlaying(false);
      transitioningRef.current = false;
      return;
    }

    // Load new track
    audio.src = targetTrack.url;
    audio.load();
    audio.loop = loopRef.current;

    // 2. Fade in if startPlaying is requested
    if (startPlaying) {
      audio.volume = 0;
      try {
        const playPromise = audio.play();
        playPromiseRef.current = playPromise;
        await playPromise;
        
        setIsPlaying(true);
        const steps = 15;
        const duration = 350; // ms
        for (let i = 1; i <= steps; i++) {
          audio.volume = (originalVol * i) / steps;
          await new Promise(r => setTimeout(r, duration / steps));
        }
        audio.volume = originalVol;
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Audio play blocked or failed:', err);
        }
        setIsPlaying(false);
      } finally {
        playPromiseRef.current = null;
      }
    } else {
      audio.volume = originalVol;
      setIsPlaying(false);
    }
    transitioningRef.current = false;
  };

  const selectTrack = async (trackId: string) => {
    const track = AMBIENCE_TRACKS.find(t => t.id === trackId) || AMBIENCE_TRACKS[0];
    if (track.id === activeTrackRef.current.id) return;
    
    const shouldPlay = isPlaying || (track.id !== 'off');
    await transitionToTrack(track, shouldPlay);
  };

  const togglePlay = async () => {
    if (!audioRef.current || !activeTrackRef.current.url) return;
    const audio = audioRef.current;

    const originalVol = volumeRef.current;

    if (isPlaying) {
      // Fade out and pause
      transitioningRef.current = true;
      const startVol = audio.volume;
      const steps = 15;
      const duration = 250;
      for (let i = steps; i >= 0; i--) {
        audio.volume = (startVol * i) / steps;
        await new Promise(r => setTimeout(r, duration / steps));
      }
      await safePause();
      setIsPlaying(false);
      transitioningRef.current = false;
    } else {
      // Fade in and play
      transitioningRef.current = true;
      audio.volume = 0;
      try {
        const playPromise = audio.play();
        playPromiseRef.current = playPromise;
        await playPromise;
        
        setIsPlaying(true);
        const steps = 15;
        const duration = 350;
        for (let i = 1; i <= steps; i++) {
          audio.volume = (originalVol * i) / steps;
          await new Promise(r => setTimeout(r, duration / steps));
        }
        audio.volume = originalVol;
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Play failed:', err);
        }
      } finally {
        playPromiseRef.current = null;
      }
      transitioningRef.current = false;
    }
  };

  return (
    <AmbienceContext.Provider value={{
      currentTrack,
      isPlaying,
      volume,
      loop,
      selectTrack,
      togglePlay,
      setVolume,
      setLoop
    }}>
      {children}
    </AmbienceContext.Provider>
  );
}

export function useAmbience() {
  const context = useContext(AmbienceContext);
  if (context === undefined) {
    throw new Error('useAmbience must be used within an AmbienceProvider');
  }
  return context;
}
