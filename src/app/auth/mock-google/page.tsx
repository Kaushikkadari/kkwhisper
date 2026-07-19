'use client';

import React, { useState } from 'react';
import { Feather, ArrowRight, UserPlus, ShieldAlert } from 'lucide-react';

interface MockGoogleUser {
  id: string;
  email: string;
  username: string;
  full_name: string;
}

export default function MockGoogleChooserPage() {
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');

  const handleSelectAccount = (user: MockGoogleUser) => {
    // Save to profiles list if it doesn't exist
    if (typeof window !== 'undefined') {
      const rawProfiles = localStorage.getItem('lib_profiles');
      const profiles = rawProfiles ? JSON.parse(rawProfiles) : [];
      
      const exists = profiles.some((p: any) => p.id === user.id);
      if (!exists) {
        profiles.push({
          id: user.id,
          username: user.username,
          email: user.email,
          provider: 'google',
          full_name: user.full_name,
          avatar_url: null,
          bio: 'Joined the sanctuary via Google.',
          website_url: null,
          social_links: {},
          role: 'writer',
          followers_count: 0,
          following_count: 0,
          total_likes_received: 0,
          created_at: new Date().toISOString()
        });
        localStorage.setItem('lib_profiles', JSON.stringify(profiles));
      }

      // Notify parent window
      if (window.opener) {
        window.opener.postMessage({
          type: 'MOCK_GOOGLE_SUCCESS',
          user
        }, window.location.origin);
        window.close();
      }
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !username || !fullName) return;

    const id = 'user-google-' + Math.random().toString(36).substr(2, 9);
    const customUser: MockGoogleUser = {
      id,
      email: email.toLowerCase(),
      username: username.toLowerCase(),
      full_name: fullName
    };

    handleSelectAccount(customUser);
  };

  const handleCancel = () => {
    if (window.opener) {
      window.opener.postMessage({ type: 'MOCK_GOOGLE_CANCEL' }, window.location.origin);
    }
    window.close();
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124] flex items-center justify-center font-sans p-4">
      <div className="max-w-md w-full bg-white border border-[#DADCE0] rounded-lg p-8 shadow-sm space-y-6">
        
        {/* Google Header Logo */}
        <div className="text-center space-y-3">
          <svg className="w-8 h-8 mx-auto" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69a5.74 5.74 0 0 1-2.48 3.77v3.13h4.01c2.34-2.16 3.69-5.33 3.69-8.75z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-4.01-3.13c-1.11.75-2.53 1.19-3.95 1.19-3.05 0-5.63-2.06-6.55-4.83H1.31v3.24C3.28 22.31 7.37 24 12 24z"/>
            <path fill="#FBBC05" d="M5.45 14.32a7.18 7.18 0 0 1 0-4.64V6.44H1.31a11.96 11.96 0 0 0 0 11.12l4.14-3.24z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.28 1.69 1.31 5.33l4.14 3.24c.92-2.77 3.5-4.82 6.55-4.82z"/>
          </svg>
          <h2 className="text-xl font-medium tracking-tight text-[#202124]">Choose an account</h2>
          <p className="text-xs text-[#5f6368]">to continue to <span className="font-semibold text-accent-gold">Whispers</span></p>
        </div>

        {/* Informative Header */}
        <div className="bg-[#E8F0FE] text-[#1967D2] p-3 rounded-lg flex gap-2.5 items-start text-xs border border-[#D2E3FC]">
          <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p>
            You are in **Whispers Mock Auth Mode**. Selecting an account simulates Google OAuth credentials returning to the application.
          </p>
        </div>

        {!showCustomForm ? (
          <div className="space-y-3">
            {/* Account List */}
            <div className="border border-[#DADCE0] rounded-lg divide-y divide-[#DADCE0] overflow-hidden">
              {/* Account 1: Julian */}
              <button
                onClick={() => handleSelectAccount({
                  id: 'user-julian',
                  email: 'julian_gray@whispers.com',
                  username: 'julian_gray',
                  full_name: 'Julian Gray'
                })}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#F8F9FA] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#1A73E8] text-white flex items-center justify-center font-semibold text-sm">
                    J
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#3C4043]">Julian Gray</p>
                    <p className="text-[10px] text-[#5f6368]">julian_gray@whispers.com</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#5f6368]" />
              </button>

              {/* Account 2: Elena */}
              <button
                onClick={() => handleSelectAccount({
                  id: 'user-elena',
                  email: 'elena_vance@whispers.com',
                  username: 'elena_vance',
                  full_name: 'Elena Vance'
                })}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#F8F9FA] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#12B77A] text-white flex items-center justify-center font-semibold text-sm">
                    E
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#3C4043]">Elena Vance</p>
                    <p className="text-[10px] text-[#5f6368]">elena_vance@whispers.com</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#5f6368]" />
              </button>

              {/* Use another account button */}
              <button
                onClick={() => setShowCustomForm(true)}
                className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-[#F8F9FA] transition-colors text-xs text-[#1a73e8] font-semibold"
              >
                <UserPlus className="w-4 h-4 text-[#1a73e8]" />
                <span>Use another mock account</span>
              </button>
            </div>

            <button
              onClick={handleCancel}
              className="w-full py-2 border border-[#DADCE0] hover:border-[#80868B] rounded text-xs text-[#5f6368] hover:text-[#202124] font-medium transition-colors"
            >
              Cancel Login
            </button>
          </div>
        ) : (
          /* Custom registration / chooser form */
          <form onSubmit={handleCustomSubmit} className="space-y-4 text-xs font-sans text-[#3C4043]">
            <div className="space-y-1">
              <label className="font-semibold text-[#5f6368]">Email address</label>
              <input
                type="email"
                placeholder="poet@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-[#DADCE0] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#1a73e8]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[#5f6368]">Full Name</label>
              <input
                type="text"
                placeholder="Elena Vance"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full border border-[#DADCE0] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#1a73e8]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[#5f6368]">Username</label>
              <input
                type="text"
                placeholder="elena_vance"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full border border-[#DADCE0] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#1a73e8]"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className="flex-1 py-2 border border-[#DADCE0] hover:bg-[#F8F9FA] rounded text-xs font-semibold transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-[#1a73e8] text-white hover:bg-[#1557b0] rounded text-xs font-semibold transition-colors"
              >
                Sign In Mock
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
