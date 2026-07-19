'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '../../components/navigation/Header';
import Footer from '../../components/navigation/Footer';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../lib/data-service';
import { 
  Feather, 
  Sparkles, 
  AlertCircle, 
  Check, 
  X, 
  Mail, 
  User, 
  Lock, 
  ChevronRight, 
  Send,
  ArrowLeft
} from 'lucide-react';
import { isLiveMode } from '../../lib/supabase';

interface UsernameStatus {
  state: 'idle' | 'checking' | 'available' | 'taken' | 'invalid';
  message: string;
  suggestions?: string[];
}

interface EmailStatus {
  state: 'idle' | 'checking' | 'valid' | 'invalid' | 'exists';
  message: string;
}

export default function AuthenticationPage() {
  const router = useRouter();
  const { 
    user, 
    profile,
    login, 
    signUp, 
    signInWithGoogle, 
    resendVerificationEmail, 
    loading: authLoading 
  } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [showResend, setShowResend] = useState(false);
  const [resendStatus, setResendStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  // Multi-step Registration Screen
  const [showVerificationScreen, setShowVerificationScreen] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  // Real-time Validation States
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>({ state: 'idle', message: '' });
  const [emailStatus, setEmailStatus] = useState<EmailStatus>({ state: 'idle', message: '' });
  const [passwordStrength, setPasswordStrength] = useState<'none' | 'weak' | 'medium' | 'strong'>('none');
  const [confirmPasswordStatus, setConfirmPasswordStatus] = useState<{ isValid: boolean; message: string }>({ isValid: true, message: '' });

  // Redirect if already logged in (Role-based redirect)
  useEffect(() => {
    if (!authLoading && user && profile) {
      if (profile.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    }
  }, [user, profile, authLoading, router]);

  // Username Suggestion Generator Helper
  const generateSuggestions = async (base: string) => {
    const cleanBase = base.toLowerCase().replace(/[^a-z0-9_]/g, '');
    const prefixCandidates = ['writer_', 'poet_', 'scribe_', 'lines_'];
    const suffixCandidates = ['_writes', 'verse', '_scribe', '_lines', '_reads'];
    const candidates: string[] = [];

    prefixCandidates.forEach(p => candidates.push(`${p}${cleanBase}`));
    suffixCandidates.forEach(s => candidates.push(`${cleanBase}${s}`));
    candidates.push(`${cleanBase}_${Math.floor(100 + Math.random() * 900)}`);
    candidates.push(`${cleanBase}${Math.floor(10 + Math.random() * 90)}`);

    const validSuggestions: string[] = [];
    for (const cand of candidates) {
      if (validSuggestions.length >= 4) break;
      const isReserved = ['admin', 'support', 'root', 'api', 'auth', 'supabase', 'whispers', 'whisper'].includes(cand);
      if (isReserved || cand.length < 3 || cand.length > 30) continue;

      try {
        const prof = await dataService.getProfileByUsername(cand);
        if (!prof && !validSuggestions.includes(cand)) {
          validSuggestions.push(cand);
        }
      } catch (err) {
        // ignore
      }
    }

    while (validSuggestions.length < 4) {
      validSuggestions.push(`${cleanBase}_${Math.floor(1000 + Math.random() * 9000)}`);
    }

    return validSuggestions;
  };

  // Real-time Sanctuary Username Validation Effect
  useEffect(() => {
    if (!isSignUp) return;
    if (!username) {
      setUsernameStatus({ state: 'idle', message: '' });
      return;
    }

    const formatRegex = /^[a-zA-Z0-9_]+$/;
    if (!formatRegex.test(username)) {
      setUsernameStatus({
        state: 'invalid',
        message: '❌ Username can only contain letters, numbers, and underscores.'
      });
      return;
    }

    if (username.includes(' ')) {
      setUsernameStatus({
        state: 'invalid',
        message: '❌ Username cannot contain spaces.'
      });
      return;
    }

    if (username.length < 3 || username.length > 30) {
      setUsernameStatus({
        state: 'invalid',
        message: '❌ Username must be between 3 and 30 characters.'
      });
      return;
    }

    const reserved = ['admin', 'support', 'root', 'api', 'auth', 'supabase', 'whispers', 'whisper'];
    if (reserved.includes(username.toLowerCase())) {
      setUsernameStatus({
        state: 'invalid',
        message: '❌ This username is reserved and unavailable.'
      });
      return;
    }

    setUsernameStatus({ state: 'checking', message: 'Checking availability...' });

    const delayDebounce = setTimeout(async () => {
      try {
        const prof = await dataService.getProfileByUsername(username);
        if (prof) {
          const suggestions = await generateSuggestions(username);
          setUsernameStatus({
            state: 'taken',
            message: '❌ This username is already taken.',
            suggestions
          });
        } else {
          setUsernameStatus({
            state: 'available',
            message: '✅ Username is available'
          });
        }
      } catch (err) {
        setUsernameStatus({ state: 'idle', message: '' });
      }
    }, 350);

    return () => clearTimeout(delayDebounce);
  }, [username, isSignUp]);

  // Real-time Email Syntax & Uniqueness Validation Effect
  useEffect(() => {
    if (!isSignUp) return;
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailStatus({ state: 'idle', message: '' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setEmailStatus({
        state: 'invalid',
        message: 'Please enter a valid email address.'
      });
      return;
    }

    setEmailStatus({ state: 'checking', message: 'Checking records...' });

    const delayDebounce = setTimeout(async () => {
      try {
        const exists = await (dataService as any).checkEmailExists(trimmedEmail);
        if (exists) {
          setEmailStatus({
            state: 'exists',
            message: 'An account with this email already exists. Please sign in instead.'
          });
        } else {
          setEmailStatus({
            state: 'valid',
            message: '✅ Email address is available'
          });
        }
      } catch (err) {
        setEmailStatus({ state: 'idle', message: '' });
      }
    }, 350);

    return () => clearTimeout(delayDebounce);
  }, [email, isSignUp]);

  // Real-time Password Strength Indicator Effect
  useEffect(() => {
    if (!isSignUp) return;
    if (!password) {
      setPasswordStrength('none');
      return;
    }

    if (password.length < 8) {
      setPasswordStrength('weak');
      return;
    }

    let complexity = 0;
    if (/[A-Z]/.test(password)) complexity++;
    if (/[a-z]/.test(password)) complexity++;
    if (/[0-9]/.test(password)) complexity++;
    if (/[^A-Za-z0-9]/.test(password)) complexity++;

    if (password.length >= 10 && complexity >= 3) {
      setPasswordStrength('strong');
    } else if (password.length >= 8 && complexity >= 2) {
      setPasswordStrength('medium');
    } else {
      setPasswordStrength('weak');
    }
  }, [password, isSignUp]);

  // Real-time Confirm Password Validation Effect
  useEffect(() => {
    if (!isSignUp) return;
    if (!confirmPassword) {
      setConfirmPasswordStatus({ isValid: true, message: '' });
      return;
    }

    if (confirmPassword === password) {
      setConfirmPasswordStatus({ isValid: true, message: '✅ Passwords match' });
    } else {
      setConfirmPasswordStatus({ isValid: false, message: '❌ Passwords do not match.' });
    }
  }, [confirmPassword, password, isSignUp]);

  // Main Registration Form Submission Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setStatus('loading');
    setErrorMsg('');
    setShowResend(false);

    try {
      if (isSignUp) {
        // 1. Writer Name check
        if (!fullName.trim()) {
          throw new Error('Writer Name is required.');
        }

        // 2. Sanctuary Username format check
        const formatRegex = /^[a-zA-Z0-9_]+$/;
        if (!username || username.includes(' ') || !formatRegex.test(username) || username.length < 3 || username.length > 30) {
          throw new Error('Please enter a valid Sanctuary Username (3-30 characters, letters/numbers/underscores only).');
        }

        const reserved = ['admin', 'support', 'root', 'api', 'auth', 'supabase', 'whispers', 'whisper'];
        if (reserved.includes(username.toLowerCase())) {
          throw new Error('This Sanctuary Username is reserved.');
        }

        // 3. Username availability check
        if (usernameStatus.state === 'taken') {
          throw new Error('Sanctuary Username is already taken.');
        }
        const userExists = await dataService.getProfileByUsername(username);
        if (userExists) {
          throw new Error('Sanctuary Username is already taken.');
        }

        // 4. Email format check
        const trimmedEmail = email.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
          throw new Error('Please enter a valid email address.');
        }

        // 5. Existing email check
        if (emailStatus.state === 'exists') {
          throw new Error('An account with this email already exists. Please sign in instead.');
        }
        const emailExists = await (dataService as any).checkEmailExists(trimmedEmail);
        if (emailExists) {
          throw new Error('An account with this email already exists. Please sign in instead.');
        }

        // 6. Password requirements check (Minimum 8 chars)
        if (!password || password.length < 8) {
          throw new Error('Password must contain at least 8 characters.');
        }

        // 7. Confirm Password match check
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }

        // Trigger sign up registration
        await signUp(trimmedEmail, username, fullName, password);

        // Success: Redirect to verification status screen (do NOT auto sign in)
        setRegisteredEmail(trimmedEmail);
        setShowVerificationScreen(true);
        setStatus('idle');
      } else {
        await login(email.trim(), password || undefined);
      }
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      const msg = err.message || 'Something went wrong. Please check your inputs.';
      setErrorMsg(msg);
      
      if (msg.toLowerCase().includes('confirm') || msg.toLowerCase().includes('verify') || msg.toLowerCase().includes('unconfirmed')) {
        setShowResend(true);
      }
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setStatus('loading');
      await signInWithGoogle();
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message || 'Google authentication failed.');
    }
  };

  const handleResendVerification = async () => {
    setResendStatus('loading');
    try {
      await resendVerificationEmail(showVerificationScreen ? registeredEmail : email);
      setResendStatus('success');
    } catch (err: any) {
      console.error(err);
      setResendStatus('error');
      setErrorMsg(err.message || 'Failed to resend verification email.');
    }
  };

  const handleBackToSignIn = () => {
    setShowVerificationScreen(false);
    setIsSignUp(false);
    setStatus('idle');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setUsername('');
    setFullName('');
    setErrorMsg('');
    setShowResend(false);
    setResendStatus('idle');
  };

  const getStrengthColor = () => {
    switch (passwordStrength) {
      case 'strong': return 'bg-accent-green';
      case 'medium': return 'bg-accent-gold';
      case 'weak': return 'bg-red-500';
      default: return 'bg-border-custom';
    }
  };

  const getStrengthLabel = () => {
    switch (passwordStrength) {
      case 'strong': return 'Strong';
      case 'medium': return 'Medium';
      case 'weak': return 'Weak';
      default: return '';
    }
  };

  if (authLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
        <Header />
        <div className="flex-grow flex items-center justify-center font-manrope text-sm text-text-muted">
          <div className="w-5 h-5 border-2 border-accent-gold border-t-transparent rounded-full animate-spin mr-2" />
          <span>Consulting auth records...</span>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary transition-all duration-300">
      <Header />

      <main className="flex-grow flex items-center justify-center px-4 py-16 bg-gradient-to-b from-transparent to-bg-secondary/20">
        <div className="max-w-md w-full bg-bg-card border border-border-custom rounded-2xl p-8 space-y-8 shadow-md relative overflow-hidden fade-in">
          
          <div className="absolute top-0 left-0 w-full h-1 bg-accent-gold" />

          {showVerificationScreen ? (
            /* 7. Dedicated Email Verification Screen View */
            <div className="space-y-6 text-center font-manrope">
              <div className="w-12 h-12 bg-accent-gold/10 border border-accent-gold/20 text-accent-gold rounded-full flex items-center justify-center mx-auto animate-pulse">
                <Mail className="w-5 h-5" />
              </div>
              
              <div className="space-y-2">
                <h2 className="font-playfair text-2xl font-bold text-text-primary">Verify your email</h2>
                <p className="text-xs text-text-muted leading-relaxed">
                  We've sent a verification link to
                </p>
                <p className="text-sm font-semibold text-text-primary underline">
                  <a href={`mailto:${registeredEmail}`}>{registeredEmail}</a>
                </p>
              </div>

              <div className="p-4 bg-bg-base border border-border-custom rounded-xl text-left space-y-2">
                <p className="text-[11px] text-text-muted leading-relaxed">
                  • Please verify your email before signing in.<br/>
                  • Your account will become active after email verification.<br/>
                  • Check your spam/junk folder if the email doesn't arrive.
                </p>
              </div>

              {resendStatus === 'success' && (
                <div className="p-3 bg-accent-green/5 border border-accent-green/20 text-accent-green rounded-lg text-left text-[11px]">
                  ✅ A fresh verification email has been dispatched.
                </div>
              )}

              {resendStatus === 'error' && (
                <div className="p-3 bg-red-500/5 border border-red-500/15 text-red-500 rounded-lg text-left text-[11px]">
                  ❌ {errorMsg}
                </div>
              )}

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={handleResendVerification}
                  disabled={resendStatus === 'loading'}
                  className="w-full py-2 rounded-lg bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                >
                  {resendStatus === 'loading' ? (
                    <div className="w-3.5 h-3.5 border-2 border-bg-base border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Resend Email</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleBackToSignIn}
                  className="w-full py-2 rounded-lg border border-border-custom hover:border-text-primary text-text-muted hover:text-text-primary transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs font-semibold"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Form Heading */}
              <div className="text-center space-y-2">
                <Feather className="w-6 h-6 text-accent-gold mx-auto" />
                <h2 className="font-playfair text-2xl font-bold tracking-tight text-text-primary animate-fade-in">
                  {isSignUp ? 'Create Writer Profile' : 'Enter the Library'}
                </h2>
                <p className="font-manrope text-xs text-text-muted">
                  {isSignUp 
                    ? 'Join our quiet reading circle and start sharing thoughts.' 
                    : 'Sign in to access your dashboard, bookmarks, and lists.'}
                </p>
              </div>

              {/* Validation Status Message Panel */}
              {status === 'error' && (
                <div className="p-4 bg-red-500/5 border border-red-500/15 text-red-500 rounded-xl font-manrope text-xs flex flex-col gap-2.5">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Access Denied</p>
                      <p className="opacity-90">{errorMsg}</p>
                    </div>
                  </div>

                  {errorMsg.toLowerCase().includes('create a profile first') && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignUp(true);
                        setStatus('idle');
                        setErrorMsg('');
                      }}
                      className="mt-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg font-bold text-[10px] w-max cursor-pointer transition-all border border-red-500/20"
                    >
                      Create Profile Now
                    </button>
                  )}

                  {showResend && (
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      disabled={resendStatus === 'loading'}
                      className="mt-1 text-left text-[11px] text-accent-gold hover:underline font-bold flex items-center gap-1 cursor-pointer w-max"
                    >
                      {resendStatus === 'loading' ? 'Requesting new link...' : 'Resend Verification Email'}
                    </button>
                  )}

                  {resendStatus === 'success' && (
                    <p className="text-[10px] text-accent-green font-semibold mt-1">
                      A fresh verification email has been dispatched. Please verify your inbox.
                    </p>
                  )}
                </div>
              )}

              {/* Main Login / Registration Form */}
              <form onSubmit={handleSubmit} className="space-y-5 font-manrope text-xs">
                
                {isSignUp && (
                  <>
                    {/* 1. Writer Name Field */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-baseline">
                        <label className="font-semibold text-text-muted">Writer Name</label>
                        <span className="text-[10px] text-text-muted/65 italic font-medium">
                          (What should readers call you?)
                        </span>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Elena Vance"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                          className="w-full bg-bg-base border border-border-custom rounded-lg pl-9 pr-3 py-2.5 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45 text-xs"
                        />
                        <User className="absolute left-3 top-3.5 w-3.5 h-3.5 text-text-muted/50" />
                      </div>
                    </div>

                    {/* 2. Sanctuary Username Field */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-baseline">
                        <label className="font-semibold text-text-muted">Sanctuary Username</label>
                        <span className="text-[10px] text-text-muted/65 italic font-medium">
                          (Profile Username)
                        </span>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="elena_vance"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          required
                          className="w-full bg-bg-base border border-border-custom rounded-lg pl-9 pr-3 py-2.5 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45 text-xs"
                        />
                        <span className="absolute left-3.5 top-3 text-sm text-text-muted/50 font-playfair font-semibold">@</span>
                      </div>

                      {/* Username Helper url format example */}
                      <p className="text-[9px] text-text-muted/60 pl-1">
                        Public URL: <span className="font-semibold">whisper.com/@{username || 'username'}</span>
                      </p>

                      {/* Username validation feedback */}
                      {usernameStatus.message && (
                        <div className="mt-1.5 pl-1">
                          <p className={`text-[10px] font-semibold ${
                            usernameStatus.state === 'available' ? 'text-accent-green' : 'text-red-500'
                          }`}>
                            {usernameStatus.message}
                          </p>

                          {/* Alternative username suggestions */}
                          {usernameStatus.state === 'taken' && usernameStatus.suggestions && (
                            <div className="mt-2 p-2.5 bg-bg-base border border-border-custom rounded-lg space-y-1.5">
                              <p className="text-[10px] font-semibold text-text-muted">Try one of these available options:</p>
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {usernameStatus.suggestions.map((suggestion) => (
                                  <button
                                    key={suggestion}
                                    type="button"
                                    onClick={() => setUsername(suggestion)}
                                    className="px-2 py-1 rounded bg-bg-secondary hover:bg-accent-gold/15 text-[10px] text-text-primary hover:text-accent-gold border border-border-custom transition-all cursor-pointer font-semibold"
                                  >
                                    {suggestion}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* 3. Email Address Field */}
                <div className="space-y-1">
                  <label className="font-semibold text-text-muted">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="writer@library.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-bg-base border border-border-custom rounded-lg pl-9 pr-3 py-2.5 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45 text-xs"
                    />
                    <Mail className="absolute left-3 top-3.5 w-3.5 h-3.5 text-text-muted/50" />
                  </div>

                  {/* Email validation feedback */}
                  {isSignUp && emailStatus.message && (
                    <div className="mt-1 pl-1">
                      <p className={`text-[10px] font-semibold ${
                        emailStatus.state === 'valid' ? 'text-accent-green' : 'text-red-500'
                      }`}>
                        {emailStatus.message}
                      </p>
                    </div>
                  )}
                </div>

                {/* 4. Password Field */}
                <div className="space-y-1">
                  <div className="flex justify-between items-baseline">
                    <label className="font-semibold text-text-muted">Password</label>
                    {!isSignUp ? (
                      <Link 
                        href="/auth/forgot-password" 
                        className="text-[10px] text-accent-gold hover:underline font-semibold"
                      >
                        Forgot Password?
                      </Link>
                    ) : (
                      <span className="text-[10px] text-text-muted/65 italic font-medium">
                        (Minimum 8 characters)
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required={isSignUp}
                      className="w-full bg-bg-base border border-border-custom rounded-lg pl-9 pr-3 py-2.5 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45 text-xs"
                    />
                    <Lock className="absolute left-3 top-3.5 w-3.5 h-3.5 text-text-muted/50" />
                  </div>

                  {/* Password Strength Indicator */}
                  {isSignUp && password && (
                    <div className="space-y-1.5 mt-1.5 pl-1">
                      <div className="flex items-center gap-1.5">
                        <div className="w-16 h-1 rounded overflow-hidden bg-border-custom relative flex">
                          <div className={`h-full ${getStrengthColor()} transition-all duration-300`} style={{
                            width: passwordStrength === 'strong' ? '100%' : passwordStrength === 'medium' ? '65%' : '35%'
                          }} />
                        </div>
                        <span className="text-[9px] font-bold uppercase text-text-muted">
                          {getStrengthLabel()}
                        </span>
                      </div>
                      {password.length < 8 && (
                        <p className="text-[9px] text-red-500 font-medium">
                          ⚠️ Password must be at least 8 characters long.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* 5. Confirm Password Field */}
                {isSignUp && (
                  <div className="space-y-1">
                    <label className="font-semibold text-text-muted">Confirm Password</label>
                    <div className="relative">
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="w-full bg-bg-base border border-border-custom rounded-lg pl-9 pr-3 py-2.5 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45 text-xs"
                      />
                      <Lock className="absolute left-3 top-3.5 w-3.5 h-3.5 text-text-muted/50" />
                    </div>

                    {/* Inline password match indicator */}
                    {confirmPassword && (
                      <div className="mt-1 pl-1">
                        <p className={`text-[10px] font-semibold ${
                          confirmPasswordStatus.isValid ? 'text-accent-green' : 'text-red-500'
                        }`}>
                          {confirmPasswordStatus.message}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={
                    status === 'loading' || 
                    (isSignUp && (
                      !fullName ||
                      !username ||
                      !email ||
                      !password ||
                      !confirmPassword ||
                      usernameStatus.state === 'taken' ||
                      usernameStatus.state === 'invalid' ||
                      emailStatus.state === 'exists' ||
                      emailStatus.state === 'invalid' ||
                      password.length < 8 ||
                      password !== confirmPassword
                    ))
                  }
                  className="w-full py-2.5 rounded-lg bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base disabled:bg-text-primary/20 disabled:text-text-muted/50 disabled:cursor-not-allowed font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer text-sm"
                >
                  {status === 'loading' ? (
                    <div className="w-4 h-4 border-2 border-bg-base border-t-transparent rounded-full animate-spin" />
                  ) : isSignUp ? (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Create Profile</span>
                    </>
                  ) : (
                    <>
                      <span>{password ? 'Sign In with Password' : 'Send Magic Login Link'}</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Mode Toggler footer link */}
              <div className="text-center font-manrope text-xs text-text-muted pt-2">
                {isSignUp ? (
                  <p>
                    Already have a writer card?{' '}
                    <button 
                      onClick={() => setIsSignUp(false)} 
                      className="text-accent-gold hover:underline font-semibold cursor-pointer bg-transparent border-none"
                    >
                      Enter Library
                    </button>
                  </p>
                ) : (
                  <p>
                    New to our library shelves?{' '}
                    <button 
                      onClick={() => setIsSignUp(true)} 
                      className="text-accent-gold hover:underline font-semibold cursor-pointer bg-transparent border-none"
                    >
                      Create Profile
                    </button>
                  </p>
                )}
              </div>
            </>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
