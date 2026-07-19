'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../shared/ThemeToggle';
import { dataService, Notification } from '../../lib/data-service';
import { useAmbience } from '../../context/AmbienceContext';
import AmbienceControl from '../shared/AmbienceControl';
import { Feather, Bell, LogOut, User, LayoutDashboard, Bookmark, BookOpen, ChevronDown, Menu, X } from 'lucide-react';

export default function Header() {
  const { user, profile, logout } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAmbienceOpen, setIsAmbienceOpen] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const ambienceTriggerRef = useRef<HTMLButtonElement>(null);

  const { currentTrack, isPlaying } = useAmbience();

  // Load notifications
  useEffect(() => {
    if (user) {
      const loadNotifications = async () => {
        try {
          const list = await dataService.getNotifications(user.id);
          setNotifications(list);
        } catch (err) {
          console.error(err);
        }
      };
      loadNotifications();
      // Poll notifications every 15s in mock mode for dynamic simulation
      const interval = setInterval(loadNotifications, 15000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Click outside handlers
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async () => {
    if (user) {
      try {
        await dataService.markNotificationsAsRead(user.id);
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border-custom bg-bg-base/80 backdrop-blur-md transition-all duration-300">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-playfair text-xl md:text-2xl font-bold tracking-tight text-text-primary group">
          <Feather className="w-5 h-5 text-accent-gold transition-transform duration-500 group-hover:rotate-12" />
          <span>Whispers</span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden sm:flex items-center gap-6 font-manrope text-sm font-medium text-text-muted">
          <Link href="/blog" className="hover:text-accent-gold transition-colors">Read</Link>
          <Link href="/blog?category=Poems" className="hover:text-accent-gold transition-colors">Poems</Link>
          <Link href="/blog?category=Short%20Stories" className="hover:text-accent-gold transition-colors">Stories</Link>
          <Link href="/about" className="hover:text-accent-gold transition-colors">About</Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {/* Reading Ambience Button */}
          <div className="relative">
            <button
              ref={ambienceTriggerRef}
              onClick={() => setIsAmbienceOpen(!isAmbienceOpen)}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold font-manrope transition-all cursor-pointer ${
                isPlaying && currentTrack.id !== 'off'
                  ? 'border-[#C5A880]/40 bg-[#C5A880]/5 text-accent-gold'
                  : 'border-border-custom hover:border-text-primary text-text-muted hover:text-text-primary'
              }`}
            >
              <span>🎧</span>
              <span>Ambience</span>
              {isPlaying && currentTrack.id !== 'off' && (
                <>
                  <span className="w-1.5 h-1.5 bg-accent-gold rounded-full animate-pulse ml-0.5" />
                  <span className="text-[10px] text-text-muted/80 max-w-[60px] truncate font-medium">
                    ({currentTrack.name})
                  </span>
                  {/* Animated Waveform */}
                  <div className="flex items-center gap-0.5 h-3 px-0.5 ml-1">
                    <span className="w-[1.5px] bg-accent-gold rounded-full animate-wave-1 h-1.5" />
                    <span className="w-[1.5px] bg-accent-gold rounded-full animate-wave-2 h-2.5" />
                    <span className="w-[1.5px] bg-accent-gold rounded-full animate-wave-3 h-1" />
                  </div>
                </>
              )}
            </button>

            <AmbienceControl 
              isOpen={isAmbienceOpen} 
              onClose={() => setIsAmbienceOpen(false)} 
              triggerRef={ambienceTriggerRef}
            />
          </div>

          <ThemeToggle />

          {user ? (
            <>
              {/* Notifications Panel */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    if (!showNotifications) handleMarkAsRead();
                  }}
                  className="p-2 text-text-muted hover:text-accent-gold transition-colors relative cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent-gold rounded-full ring-2 ring-bg-base" />
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-bg-card border border-border-custom rounded-lg shadow-lg py-2 z-50 text-sm">
                    <div className="px-4 py-2 border-b border-border-custom font-manrope font-semibold text-text-primary flex justify-between items-center">
                      <span>Notifications</span>
                      {unreadCount > 0 && (
                        <span className="text-xs bg-accent-gold/10 text-accent-gold px-2 py-0.5 rounded-full">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-text-muted font-manrope text-xs">
                        No notifications yet.
                      </div>
                    ) : (
                      <div className="divide-y divide-border-custom">
                        {notifications.map(n => (
                          <div 
                            key={n.id} 
                            className={`p-3 font-manrope transition-colors hover:bg-bg-secondary/40 ${!n.is_read ? 'bg-accent-gold/5' : ''}`}
                          >
                            <div className="text-text-primary text-xs">
                              <span className="font-semibold">{n.sender?.full_name || n.sender?.username || 'Someone'}</span>
                              {n.type === 'like' && ' liked your post '}
                              {n.type === 'reaction' && ' reacted to your writing '}
                              {n.type === 'comment' && ' commented on your post '}
                              {n.type === 'reply' && ' replied to your comment '}
                              {n.type === 'follow' && ' followed your library'}
                              
                              {n.post && (
                                <Link 
                                  href={`/blog/${n.post.slug}`}
                                  className="text-accent-gold hover:underline font-serif italic"
                                  onClick={() => setShowNotifications(false)}
                                >
                                  "{n.post.title}"
                                </Link>
                              )}
                            </div>
                            <span className="text-[10px] text-text-muted mt-1 block">
                              {new Date(n.created_at).toLocaleDateString(undefined, { 
                                month: 'short', 
                                day: 'numeric', 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* User Dropdown */}
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-1.5 p-1 rounded-full border border-border-custom bg-bg-card hover:bg-bg-secondary/50 text-text-primary transition-all cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-accent-gold/10 text-accent-gold flex items-center justify-center font-playfair font-bold text-sm">
                    {profile?.full_name?.charAt(0) || profile?.username?.charAt(0) || 'U'}
                  </div>
                  <ChevronDown className="w-4 h-4 text-text-muted" />
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-52 bg-bg-card border border-border-custom rounded-lg shadow-lg py-1.5 z-50 font-manrope text-sm text-text-muted">
                    <div className="px-4 py-2 border-b border-border-custom">
                      <p className="font-medium text-text-primary truncate">{profile?.full_name || user.username}</p>
                      <p className="text-xs text-text-muted truncate">{user.email}</p>
                    </div>

                    <Link
                      href={`/profile/${profile?.username || user.username}`}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-bg-secondary/40 hover:text-accent-gold transition-colors"
                      onClick={() => setShowUserDropdown(false)}
                    >
                      <User className="w-4 h-4" />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      href={profile?.role === 'admin' ? '/admin' : '/dashboard'}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-bg-secondary/40 hover:text-accent-gold transition-colors"
                      onClick={() => setShowUserDropdown(false)}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Dashboard</span>
                    </Link>

                    <Link
                      href="/dashboard/write"
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-bg-secondary/40 hover:text-accent-gold transition-colors"
                      onClick={() => setShowUserDropdown(false)}
                    >
                      <Feather className="w-4 h-4" />
                      <span>Write New</span>
                    </Link>

                    {profile?.role === 'admin' && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-bg-secondary/40 hover:text-accent-gold transition-colors"
                        onClick={() => setShowUserDropdown(false)}
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>Admin Panel</span>
                      </Link>
                    )}

                    <div className="border-t border-border-custom my-1" />

                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-red-500 hover:bg-red-50/5 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              href="/auth"
              className="px-4 py-1.5 rounded-full bg-text-primary text-bg-base hover:bg-accent-gold transition-all duration-300 font-manrope text-sm font-semibold"
            >
              Sign In
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden p-2 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            aria-label="Toggle Mobile Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-border-custom bg-bg-card font-manrope text-sm text-text-muted divide-y divide-border-custom/50 fade-in py-1">
          <Link
            href="/blog"
            className="block px-4 py-3 hover:text-accent-gold hover:bg-bg-secondary/35 transition-all"
            onClick={() => setMobileMenuOpen(false)}
          >
            Read
          </Link>
          <Link
            href="/blog?category=Poems"
            className="block px-4 py-3 hover:text-accent-gold hover:bg-bg-secondary/35 transition-all"
            onClick={() => setMobileMenuOpen(false)}
          >
            Poems
          </Link>
          <Link
            href="/blog?category=Short%20Stories"
            className="block px-4 py-3 hover:text-accent-gold hover:bg-bg-secondary/35 transition-all"
            onClick={() => setMobileMenuOpen(false)}
          >
            Stories
          </Link>
          <Link
            href="/about"
            className="block px-4 py-3 hover:text-accent-gold hover:bg-bg-secondary/35 transition-all"
            onClick={() => setMobileMenuOpen(false)}
          >
            About
          </Link>
          
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setIsAmbienceOpen(true);
            }}
            className="w-full text-left flex items-center justify-between px-4 py-3 hover:text-accent-gold hover:bg-bg-secondary/35 transition-all cursor-pointer font-medium"
          >
            <div className="flex items-center gap-2">
              <span>🎧</span>
              <span>Reading Ambience</span>
              {isPlaying && currentTrack.id !== 'off' && (
                <span className="text-xs text-accent-gold font-normal">
                  ({currentTrack.name})
                </span>
              )}
            </div>
            {isPlaying && currentTrack.id !== 'off' && (
              <div className="flex items-center gap-0.5 h-3 px-0.5">
                <span className="w-[1.5px] bg-accent-gold rounded-full animate-wave-1 h-1.5" />
                <span className="w-[1.5px] bg-accent-gold rounded-full animate-wave-2 h-2.5" />
                <span className="w-[1.5px] bg-accent-gold rounded-full animate-wave-3 h-1" />
              </div>
            )}
          </button>

          {!user && (
            <Link
              href="/auth"
              className="block px-4 py-3 text-accent-gold font-semibold hover:bg-bg-secondary/35 transition-all"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sign In / Register
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
