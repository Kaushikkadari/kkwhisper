'use client';

import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full border border-border-custom bg-bg-card text-text-muted hover:text-accent-gold transition-all duration-300 shadow-sm focus:outline-none focus:ring-1 focus:ring-accent-gold/50 cursor-pointer"
      aria-label="Toggle visual theme"
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        {theme === 'light' ? (
          <Moon className="w-5 h-5 transition-transform duration-500 rotate-0 scale-100" />
        ) : (
          <Sun className="w-5 h-5 transition-transform duration-500 rotate-180 scale-100" />
        )}
      </div>
    </button>
  );
}
