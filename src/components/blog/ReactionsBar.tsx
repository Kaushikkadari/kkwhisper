'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataService, ReactionType } from '../../lib/data-service';

interface ReactionsBarProps {
  postId: string;
  initialCounts: Record<string, number>;
  onReactionChange?: () => void;
}

interface ReactionOption {
  type: ReactionType;
  emoji: string;
  label: string;
  colorClass: string;
}

const REACTION_OPTIONS: ReactionOption[] = [
  { type: 'loved', emoji: '❤️', label: 'Loved', colorClass: 'hover:bg-red-500/10 text-red-500 border-red-500/20' },
  { type: 'peaceful', emoji: '🌿', label: 'Peaceful', colorClass: 'hover:bg-green-500/10 text-green-600 border-green-500/20' },
  { type: 'inspired', emoji: '✨', label: 'Inspired', colorClass: 'hover:bg-amber-500/10 text-amber-500 border-amber-500/20' },
  { type: 'comforted', emoji: '💙', label: 'Comforted', colorClass: 'hover:bg-blue-500/10 text-blue-500 border-blue-500/20' },
  { type: 'emotional', emoji: '🌧', label: 'Emotional', colorClass: 'hover:bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  { type: 'thoughtful', emoji: '🌙', label: 'Thoughtful', colorClass: 'hover:bg-purple-500/10 text-purple-400 border-purple-500/20' }
];

export default function ReactionsBar({ postId, initialCounts, onReactionChange }: ReactionsBarProps) {
  const { user } = useAuth();
  const [counts, setCounts] = useState<Record<string, number>>(initialCounts);
  const [userReaction, setUserReaction] = useState<ReactionType | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch initial user reaction
  useEffect(() => {
    if (user) {
      const fetchUserReaction = async () => {
        try {
          const reaction = await dataService.getUserReaction(postId, user.id);
          if (reaction) {
            setUserReaction(reaction.type);
          }
        } catch (err) {
          console.error('Error fetching reaction status:', err);
        }
      };
      fetchUserReaction();
    }
  }, [postId, user]);

  // Sync counts if parent update
  useEffect(() => {
    setCounts(initialCounts);
  }, [initialCounts]);

  const handleReact = async (type: ReactionType) => {
    if (!user) {
      alert('Please sign in to react to this writing.');
      return;
    }
    if (loading) return;
    
    setLoading(true);
    const originalReaction = userReaction;
    const originalCounts = { ...counts };

    // Optimistic UI updates
    let newReaction: ReactionType | null = type;
    let countsUpdate = { ...counts };

    if (originalReaction === type) {
      // Toggle off
      newReaction = null;
      countsUpdate[type] = Math.max(0, countsUpdate[type] - 1);
    } else {
      // Toggle off original if existing, and toggle on new
      if (originalReaction) {
        countsUpdate[originalReaction] = Math.max(0, countsUpdate[originalReaction] - 1);
      }
      countsUpdate[type] = (countsUpdate[type] || 0) + 1;
    }

    setUserReaction(newReaction);
    setCounts(countsUpdate);

    try {
      await dataService.toggleReaction(postId, user.id, type);
      if (onReactionChange) onReactionChange();
    } catch (err) {
      console.error(err);
      // Revert on error
      setUserReaction(originalReaction);
      setCounts(originalCounts);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-6 border-y border-border-custom transition-all duration-300">
      <h4 className="font-manrope text-xs font-semibold uppercase tracking-wider text-text-muted mb-4 text-center sm:text-left">
        How did this text make you feel?
      </h4>
      
      <div className="flex flex-wrap justify-center sm:justify-start gap-3">
        {REACTION_OPTIONS.map((option) => {
          const isSelected = userReaction === option.type;
          const count = counts[option.type] || 0;

          return (
            <button
              key={option.type}
              onClick={() => handleReact(option.type)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-manrope transition-all duration-300 cursor-pointer ${
                isSelected
                  ? 'bg-accent-gold/10 border-accent-gold text-accent-gold scale-105 shadow-sm'
                  : 'bg-bg-card border-border-custom hover:border-text-muted text-text-muted'
              } ${option.colorClass}`}
              title={option.label}
            >
              <span className={`transition-transform duration-300 ${isSelected ? 'animate-bounce' : 'group-hover:scale-110'}`}>
                {option.emoji}
              </span>
              <span className="font-medium text-xs">{option.label}</span>
              {count > 0 && (
                <span className="text-[10px] opacity-80 font-bold px-1.5 py-0.25 rounded-full bg-border-custom/40">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
