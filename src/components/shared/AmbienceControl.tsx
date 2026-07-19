'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAmbience, AMBIENCE_TRACKS } from '../../context/AmbienceContext';
import { Play, Pause, Volume2, RotateCw, X } from 'lucide-react';

interface AmbienceControlProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}

export default function AmbienceControl({ isOpen, onClose, triggerRef }: AmbienceControlProps) {
  const {
    currentTrack,
    isPlaying,
    volume,
    loop,
    selectTrack,
    togglePlay,
    setVolume,
    setLoop
  } = useAmbience();

  const panelRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);

  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile viewport vs desktop viewport
  useEffect(() => {
    setMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Don't close if clicking the trigger button itself
      if (triggerRef?.current && triggerRef.current.contains(e.target as Node)) {
        return;
      }
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose, triggerRef]);

  // Touch handlers for mobile swipe down to close
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - touchStartY.current;
    
    // Swipe down threshold
    if (diff > 80) {
      onClose();
      touchStartY.current = null;
    }
  };

  const handleTouchEnd = () => {
    touchStartY.current = null;
  };

  if (!mounted) return null;

  const panelContent = (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobile && (
        <div 
          className={`fixed inset-0 bg-black/40 z-40 backdrop-blur-[1px] transition-opacity duration-300 ${
            isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onClick={onClose}
        />
      )}

      {/* Control Panel Container */}
      <div
        ref={panelRef}
        className={`
          z-50 font-manrope text-text-primary
          
          /* Mobile Bottom Sheet */
          fixed inset-x-0 bottom-0 max-h-[85vh] bg-bg-card/95 border-t border-border-custom rounded-t-2xl shadow-2xl p-5
          transition-all duration-300 ease-out
          ${isOpen ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'}
          
          /* Desktop Popover */
          sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:bottom-auto sm:mt-2 sm:w-80 sm:rounded-xl sm:border sm:shadow-lg
          sm:transform sm:transition-all sm:duration-200
          sm:${isOpen ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'}
        `}
      >
        {/* Mobile Swipe Handle Indicator */}
        {isMobile && (
          <div 
            className="flex justify-center pb-3 cursor-grab active:cursor-grabbing"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="w-12 h-1 bg-border-custom rounded-full" />
          </div>
        )}

        {/* Title Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border-custom/60">
          <div className="flex items-center gap-1.5">
            <span className="text-base text-accent-gold">🎧</span>
            <h3 className="font-playfair text-sm font-bold tracking-tight text-text-primary">
              Reading Ambience
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-full text-text-muted hover:text-text-primary hover:bg-bg-secondary/40 transition-all cursor-pointer"
            aria-label="Close panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Currently Playing status */}
        <div className="py-3 border-b border-border-custom/50 flex items-center justify-between text-xs">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">
            Currently Playing
          </span>
          <span className={`font-semibold flex items-center gap-1.5 ${isPlaying && currentTrack.id !== 'off' ? 'text-accent-gold' : 'text-text-muted'}`}>
            <span>{currentTrack.icon}</span>
            <span>{isPlaying && currentTrack.id !== 'off' ? `${currentTrack.name} Playing` : 'Off'}</span>
          </span>
        </div>

        {/* Track Options Grid */}
        <div className="py-4 space-y-2.5">
          <label className="text-[10px] text-text-muted uppercase tracking-wider font-semibold block">
            Choose Ambience
          </label>
          <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
            {AMBIENCE_TRACKS.map((track) => (
              <button
                key={track.id}
                onClick={() => selectTrack(track.id)}
                className={`flex items-center gap-2.5 p-2 rounded-lg text-left transition-all text-[11px] font-medium border ${
                  currentTrack.id === track.id
                    ? 'bg-[#C5A880]/10 border-[#C5A880]/30 text-accent-gold'
                    : 'bg-bg-secondary/40 border-transparent hover:bg-bg-secondary/70 text-text-muted hover:text-text-primary'
                } cursor-pointer`}
              >
                <span className="text-sm">{track.icon}</span>
                <span className="truncate">{track.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Controls Layout */}
        <div className="space-y-4 pt-3 border-t border-border-custom/50">
          
          {/* Volume Control */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-text-muted uppercase tracking-wider font-semibold">
              <span className="flex items-center gap-1">
                <Volume2 className="w-3 h-3 text-text-muted" />
                <span>Volume</span>
              </span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full h-1 bg-border-custom rounded-lg appearance-none cursor-pointer accent-accent-gold"
              aria-label="Volume slider"
            />
          </div>

          {/* Loop & Play toggle controls */}
          <div className="flex items-center justify-between pt-1">
            {/* Loop Switch */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={loop}
                onChange={(e) => setLoop(e.target.checked)}
                className="rounded border-[#C5A880]/40 text-accent-gold focus:ring-accent-gold/40 h-3.5 w-3.5 bg-bg-base cursor-pointer"
              />
              <span className="text-[11px] font-medium text-text-muted flex items-center gap-1">
                <RotateCw className="w-3 h-3" />
                <span>Continuous Loop</span>
              </span>
            </label>
          </div>

          {/* Master Play/Pause Action Button */}
          <button
            onClick={togglePlay}
            disabled={currentTrack.id === 'off'}
            className={`w-full py-2.5 rounded-lg flex items-center justify-center gap-2 font-manrope text-xs font-bold transition-all border ${
              currentTrack.id === 'off'
                ? 'opacity-40 cursor-not-allowed bg-bg-secondary border-border-custom text-text-muted'
                : isPlaying
                ? 'bg-red-500/5 hover:bg-red-500/10 border-red-500/10 text-red-500 hover:text-red-600'
                : 'bg-accent-gold/15 hover:bg-accent-gold/25 border-[#C5A880]/30 text-accent-gold'
            } cursor-pointer`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause Ambience</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Play Ambience</span>
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );

  if (isMobile) {
    return createPortal(panelContent, document.body);
  }

  return panelContent;
}
