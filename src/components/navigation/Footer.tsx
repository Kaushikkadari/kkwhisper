'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { dataService } from '../../lib/data-service';
import { Mail, ArrowRight, Rss } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      await dataService.subscribeNewsletter(email);
      setStatus('success');
      setEmail('');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <footer className="w-full bg-bg-secondary border-t border-border-custom transition-all duration-300">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* About Section */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="font-playfair text-xl font-bold text-text-primary">Whispers of the Library</h3>
          <p className="font-manrope text-sm text-text-muted max-w-sm leading-relaxed">
            A quiet sanctuary for poems, reflections, letters, and short stories. Here, we slow down, listen to the quiet, and find resonance in the words we struggle to speak aloud.
          </p>
          <div className="flex items-center gap-4 text-text-muted pt-2">
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-accent-gold transition-colors" aria-label="Twitter">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-accent-gold transition-colors" aria-label="Instagram">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-accent-gold transition-colors" aria-label="GitHub">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
              </svg>
            </a>
            <Link href="/rss.xml" className="hover:text-accent-gold transition-colors">
              <Rss className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-4">
          <h4 className="font-manrope text-sm font-semibold uppercase tracking-wider text-text-primary">Sanctuary</h4>
          <ul className="font-manrope text-sm text-text-muted space-y-2.5">
            <li>
              <Link href="/blog" className="hover:text-accent-gold transition-colors">Start Reading</Link>
            </li>
            <li>
              <Link href="/blog?category=Poems" className="hover:text-accent-gold transition-colors">Poems</Link>
            </li>
            <li>
              <Link href="/blog?category=Reflections" className="hover:text-accent-gold transition-colors">Reflections</Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-accent-gold transition-colors">Our Philosophy</Link>
            </li>
          </ul>
        </div>

        {/* Newsletter subscription */}
        <div className="space-y-4">
          <h4 className="font-manrope text-sm font-semibold uppercase tracking-wider text-text-primary">Subscribe</h4>
          <p className="font-manrope text-xs text-text-muted leading-relaxed">
            Join the reading circle. Receive rare letters, quiet stories, and updates when new texts are placed on the shelves.
          </p>
          
          <form onSubmit={handleSubscribe} className="space-y-2">
            <div className="relative flex items-center">
              <input
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-3 pr-10 py-2 border border-border-custom rounded-md bg-bg-card font-manrope text-sm text-text-primary placeholder:text-text-muted/50 focus:outline-none focus:ring-1 focus:ring-accent-gold/40 focus:border-accent-gold/40 transition-all"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="absolute right-1 p-1.5 text-text-muted hover:text-accent-gold transition-colors disabled:opacity-50 cursor-pointer"
                aria-label="Subscribe"
              >
                {status === 'loading' ? (
                  <div className="w-4 h-4 border-2 border-accent-gold border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </div>
            
            {status === 'success' && (
              <p className="font-manrope text-[11px] text-accent-green">You have subscribed to the letters.</p>
            )}
            {status === 'error' && (
              <p className="font-manrope text-[11px] text-red-500">Failed to subscribe. Please try again.</p>
            )}
          </form>
        </div>
      </div>

      <div className="border-t border-border-custom py-6">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-manrope text-xs text-text-muted">
          <div>
            &copy; {new Date().getFullYear()} Whispers of the Library. All rights reserved.
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-accent-gold transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-accent-gold transition-colors">Terms of Service</Link>
            <Link href="/contact" className="hover:text-accent-gold transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
