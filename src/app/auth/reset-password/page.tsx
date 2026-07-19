'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '../../../components/navigation/Header';
import Footer from '../../../components/navigation/Footer';
import { useAuth } from '../../../context/AuthContext';
import { Feather, AlertCircle, ShieldAlert, KeyRound } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    if (password !== confirmPassword) {
      setStatus('error');
      setErrorMsg('Passwords do not match. Please verify your entries.');
      return;
    }

    if (password.length < 6) {
      setStatus('error');
      setErrorMsg('Password should be at least 6 characters long.');
      return;
    }

    setStatus('loading');
    setErrorMsg('');

    try {
      await updatePassword(password);
      setStatus('success');
      setTimeout(() => {
        router.push('/auth');
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message || 'Failed to update password. Session may have expired.');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary transition-all duration-300">
      <Header />

      <main className="flex-grow flex items-center justify-center px-4 py-16 bg-gradient-to-b from-transparent to-bg-secondary/20">
        <div className="max-w-md w-full bg-bg-card border border-border-custom rounded-2xl p-8 space-y-8 shadow-md relative overflow-hidden fade-in">
          
          <div className="absolute top-0 left-0 w-full h-1 bg-accent-gold" />

          {/* Heading */}
          <div className="text-center space-y-2">
            <Feather className="w-6 h-6 text-accent-gold mx-auto" />
            <h2 className="font-playfair text-2xl font-bold tracking-tight text-text-primary">
              Set New Password
            </h2>
            <p className="font-manrope text-xs text-text-muted">
              Choose a strong, secure password containing at least 6 characters.
            </p>
          </div>

          {/* Status Alert Messages */}
          {status === 'success' && (
            <div className="p-4 bg-accent-green/5 border border-accent-green/20 text-accent-green rounded-xl font-manrope text-xs text-center space-y-1">
              <p className="font-semibold">Password Reset Completed</p>
              <p className="opacity-90">
                Your credentials have been securely updated. Redirecting you to sign in...
              </p>
            </div>
          )}

          {status === 'error' && (
            <div className="p-4 bg-red-500/5 border border-red-500/15 text-red-500 rounded-xl font-manrope text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Update Rejected</p>
                <p className="opacity-90">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Form */}
          {status !== 'success' && (
            <form onSubmit={handleSubmit} className="space-y-4 font-manrope text-xs">
              
              {/* New Password */}
              <div className="space-y-1">
                <label className="font-semibold text-text-muted">New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-bg-base border border-border-custom rounded-lg p-2.5 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45"
                />
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="font-semibold text-text-muted">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full bg-bg-base border border-border-custom rounded-lg p-2.5 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-2.5 rounded-lg bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer text-sm"
              >
                {status === 'loading' ? (
                  <div className="w-4 h-4 border-2 border-bg-base border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Apply Changes</span>
                  </>
                )}
              </button>
            </form>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
