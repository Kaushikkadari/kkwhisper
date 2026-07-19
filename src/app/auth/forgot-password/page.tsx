'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '../../../components/navigation/Header';
import Footer from '../../../components/navigation/Footer';
import { useAuth } from '../../../context/AuthContext';
import { Feather, AlertCircle, ArrowLeft, Send } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { resetPasswordForEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    setErrorMsg('');

    try {
      await resetPasswordForEmail(email);
      setStatus('success');
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message || 'Failed to send recovery email. Please verify the address.');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary transition-all duration-300">
      <Header />

      <main className="flex-grow flex items-center justify-center px-4 py-16 bg-gradient-to-b from-transparent to-bg-secondary/20">
        <div className="max-w-md w-full bg-bg-card border border-border-custom rounded-2xl p-8 space-y-8 shadow-md relative overflow-hidden fade-in">
          
          <div className="absolute top-0 left-0 w-full h-1 bg-accent-gold" />

          {/* Back button */}
          <Link
            href="/auth"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-accent-gold transition-colors font-manrope font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </Link>

          {/* Heading */}
          <div className="text-center space-y-2">
            <Feather className="w-6 h-6 text-accent-gold mx-auto" />
            <h2 className="font-playfair text-2xl font-bold tracking-tight text-text-primary">
              Restore Access
            </h2>
            <p className="font-manrope text-xs text-text-muted">
              Enter your email below and we will send you a secure link to reset your password.
            </p>
          </div>

          {/* Status Alert Messages */}
          {status === 'success' && (
            <div className="p-4 bg-accent-green/5 border border-accent-green/20 text-accent-green rounded-xl font-manrope text-xs text-center space-y-1">
              <p className="font-semibold">Recovery Link Dispatched</p>
              <p className="opacity-90">
                Please check your email inbox and spam folder for instructions to configure a new password.
              </p>
            </div>
          )}

          {status === 'error' && (
            <div className="p-4 bg-red-500/5 border border-red-500/15 text-red-500 rounded-xl font-manrope text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Request Failed</p>
                <p className="opacity-90">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Form */}
          {status !== 'success' && (
            <form onSubmit={handleSubmit} className="space-y-5 font-manrope text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-text-muted">Email Address</label>
                <input
                  type="email"
                  placeholder="writer@library.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Reset Instructions</span>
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
