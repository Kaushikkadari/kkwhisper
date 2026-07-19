'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isLiveMode } from '../../../lib/supabase';
import { Feather } from 'lucide-react';

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    if (!isLiveMode || !supabase) {
      router.push('/dashboard');
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        router.push('/dashboard');
      } else if (event === 'INITIAL_SESSION' && !session) {
        // Wait a small moment to let hash values resolve, otherwise fallback to login
        const timer = setTimeout(() => {
          router.push('/auth');
        }, 3000);
        return () => clearTimeout(timer);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary items-center justify-center font-manrope">
      <div className="text-center space-y-4 max-w-sm px-4 fade-in">
        <Feather className="w-8 h-8 text-accent-gold mx-auto animate-pulse" />
        <h2 className="font-playfair text-xl font-semibold text-text-primary">Consulting the Library Index</h2>
        <p className="text-xs text-text-muted leading-relaxed">
          Completing authentication handshake. Opening doors to your writer studio...
        </p>
        <div className="w-16 h-0.5 bg-border-custom mx-auto overflow-hidden relative">
          <div className="w-1/2 h-full bg-accent-gold absolute left-0 animate-spin-slow rounded" />
        </div>
      </div>
    </div>
  );
}
