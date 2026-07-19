'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '../../components/navigation/Header';
import Footer from '../../components/navigation/Footer';
import { useAuth } from '../../context/AuthContext';
import { dataService, Report, NewsletterSubscriber, Profile, Post, Comment, Reaction, Follow, Bookmark } from '../../lib/data-service';
import { 
  ShieldCheck, AlertOctagon, Mail, Settings, Users, 
  ArrowLeft, CheckCircle, XCircle, ShieldAlert, Feather, Sparkles 
} from 'lucide-react';

export default function AdminPanel() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  
  const [reports, setReports] = useState<Report[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [follows, setFollows] = useState<Follow[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'reports' | 'subscribers' | 'users' | 'settings'>('reports');
  const [searchQuery, setSearchQuery] = useState('');

  // Site settings state simulation
  const [tagline, setTagline] = useState('"A home for poems, reflections, stories, and the emotions we struggle to put into words."');
  const [allowPublicSignup, setAllowPublicSignup] = useState(true);
  const [enableComments, setEnableComments] = useState(true);

  // Admin access validation
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth');
      } else if (profile && profile.role !== 'admin') {
        router.push('/dashboard');
      }
    }
  }, [user, profile, authLoading, router]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [
        repList, 
        subList, 
        profList, 
        postList, 
        commentList, 
        reactionList, 
        followList, 
        bookmarkList
      ] = await Promise.all([
        dataService.getReports(),
        dataService.getSubscribers(),
        dataService.getAllProfiles(),
        dataService.getPosts(),
        dataService.getAllComments(),
        dataService.getAllReactions(),
        dataService.getAllFollows(),
        dataService.getAllBookmarks()
      ]);

      setReports(repList);
      setSubscribers(subList);
      setProfiles(profList);
      setPosts(postList);
      setComments(commentList);
      setReactions(reactionList);
      setFollows(followList);
      setBookmarks(bookmarkList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile && profile.role === 'admin') {
      loadAdminData();
    }
  }, [profile]);

  const handleResolveReport = async (id: string, action: 'resolved' | 'dismissed') => {
    try {
      await dataService.updateReportStatus(id, action);
      await loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleChangeRole = async (userId: string, newRole: Profile['role']) => {
    try {
      await dataService.updateProfile(userId, { role: newRole });
      await loadAdminData();
      alert('User permissions updated successfully.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (userId === 'user-lib-admin') {
      alert('Cannot delete the primary administrator account.');
      return;
    }
    if (userId === user?.id) {
      alert('Cannot delete your own active administrator account.');
      return;
    }

    if (!confirm('Are you sure you want to permanently delete this user? All their published posts, drafts, comments, and reactions will be permanently purged. This action is irreversible.')) {
      return;
    }

    try {
      setLoading(true);
      await dataService.deleteUser(userId);
      await loadAdminData();
      alert('User and all associated data have been permanently deleted.');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to delete user.');
      await loadAdminData();
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Site settings updated in library index.');
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
        <Header />
        <div className="flex-grow flex items-center justify-center font-manrope text-sm text-text-muted">
          <div className="w-5 h-5 border-2 border-accent-gold border-t-transparent rounded-full animate-spin mr-2" />
          <span>Opening admin vaults...</span>
        </div>
        <Footer />
      </div>
    );
  }

  // Double check admin role
  if (!profile || profile.role !== 'admin') return null;

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary transition-all duration-300">
      <Header />

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-12 space-y-10">
        
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-custom pb-6">
          <div className="space-y-1">
            <h1 className="font-playfair text-3xl font-bold text-text-primary flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-accent-gold" />
              <span>Sanctuary Admin Console</span>
            </h1>
            <p className="font-manrope text-sm text-text-muted">Manage library reports, users, subscribers, and indexing options.</p>
          </div>
          
          <Link
            href="/dashboard"
            className="px-4 py-2 border border-border-custom hover:border-text-primary rounded-full font-manrope text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-manrope">
          
          {/* Card 1: Users & Connections */}
          <div className="p-5 bg-bg-card border border-border-custom rounded-2xl shadow-sm space-y-3 transition-all hover:border-accent-gold/45">
            <h3 className="text-xs text-text-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-accent-gold" />
              <span>Users & Followers</span>
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif text-text-primary font-bold">{profiles.length}</span>
              <span className="text-[10px] text-text-muted font-medium">Registered</span>
            </div>
            <div className="text-[10px] text-text-muted flex justify-between pt-1 border-t border-border-custom/30">
              <span>Follow connections:</span>
              <span className="font-semibold text-text-primary">{follows.length}</span>
            </div>
          </div>

          {/* Card 2: Writings & Drafts */}
          <div className="p-5 bg-bg-card border border-border-custom rounded-2xl shadow-sm space-y-3 transition-all hover:border-accent-gold/45">
            <h3 className="text-xs text-text-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Feather className="w-4 h-4 text-accent-gold" />
              <span>Writings Index</span>
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif text-text-primary font-bold">{posts.length}</span>
              <span className="text-[10px] text-text-muted font-medium">Total</span>
            </div>
            <div className="text-[10px] text-text-muted flex justify-between pt-1 border-t border-border-custom/30">
              <span>{posts.filter(p => p.status === 'published').length} Published</span>
              <span>&middot;</span>
              <span>{posts.filter(p => p.status === 'draft').length} Drafts</span>
            </div>
            <div className="text-[10px] text-text-muted flex justify-between gap-2">
              <span>Categories: <strong className="text-text-primary">{new Set(posts.map(p => p.category).filter(Boolean)).size}</strong></span>
              <span>Tags: <strong className="text-text-primary">{new Set(posts.flatMap(p => p.tags || [])).size}</strong></span>
            </div>
          </div>

          {/* Card 3: Engagement Metrics */}
          <div className="p-5 bg-bg-card border border-border-custom rounded-2xl shadow-sm space-y-3 transition-all hover:border-accent-gold/45">
            <h3 className="text-xs text-text-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-accent-gold" />
              <span>Engagement</span>
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif text-text-primary font-bold">
                {posts.reduce((sum, p) => sum + (p.views_count || 0), 0)}
              </span>
              <span className="text-[10px] text-text-muted font-medium">Views</span>
            </div>
            <div className="text-[10px] text-text-muted flex justify-between pt-1 border-t border-border-custom/30">
              <span>{reactions.length} Reactions</span>
              <span>&middot;</span>
              <span>{comments.length} Comments</span>
            </div>
          </div>

          {/* Card 4: Subscriptions & Bookmarks */}
          <div className="p-5 bg-bg-card border border-border-custom rounded-2xl shadow-sm space-y-3 transition-all hover:border-accent-gold/45">
            <h3 className="text-xs text-text-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-accent-gold" />
              <span>Reach & Saves</span>
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif text-text-primary font-bold">{subscribers.length}</span>
              <span className="text-[10px] text-text-muted font-medium">Subscribers</span>
            </div>
            <div className="text-[10px] text-text-muted flex justify-between pt-1 border-t border-border-custom/30">
              <span>Total bookmarks:</span>
              <span className="font-semibold text-text-primary">{bookmarks.length}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-6 border-b border-border-custom pb-2 font-manrope text-sm font-semibold overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('reports')}
            className={`pb-2 relative whitespace-nowrap cursor-pointer ${activeTab === 'reports' ? 'text-accent-gold font-bold' : 'text-text-muted'}`}
          >
            Reports ({reports.filter(r => r.status === 'pending').length})
            {activeTab === 'reports' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />}
          </button>
          
          <button
            onClick={() => setActiveTab('subscribers')}
            className={`pb-2 relative whitespace-nowrap cursor-pointer ${activeTab === 'subscribers' ? 'text-accent-gold font-bold' : 'text-text-muted'}`}
          >
            Newsletter Subscribers ({subscribers.length})
            {activeTab === 'subscribers' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />}
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`pb-2 relative whitespace-nowrap cursor-pointer ${activeTab === 'users' ? 'text-accent-gold font-bold' : 'text-text-muted'}`}
          >
            User Accounts ({profiles.length})
            {activeTab === 'users' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />}
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-2 relative whitespace-nowrap cursor-pointer ${activeTab === 'settings' ? 'text-accent-gold font-bold' : 'text-text-muted'}`}
          >
            Site Settings
            {activeTab === 'settings' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />}
          </button>
        </div>

        {/* Tab content */}
        <div className="space-y-6">
          
          {/* 1. Reports Tab */}
          {activeTab === 'reports' && (
            <div className="space-y-4 fade-in font-manrope">
              {reports.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border-custom rounded-xl text-text-muted text-sm">
                  No pending abuse reports found.
                </div>
              ) : (
                <div className="border border-border-custom rounded-xl overflow-hidden bg-bg-card divide-y divide-border-custom">
                  {reports.map((report) => (
                    <div key={report.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs">
                      <div className="space-y-2 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-red-500 flex items-center gap-1">
                            <AlertOctagon className="w-3.5 h-3.5" /> Flagged
                          </span>
                          <span className="text-text-muted">&middot;</span>
                          <span className="text-text-muted">Reporter: @{report.reporter?.username}</span>
                          <span className="text-text-muted">&middot;</span>
                          <span className="text-text-muted">Status: <strong className="capitalize">{report.status}</strong></span>
                        </div>
                        
                        <p className="text-text-primary text-sm leading-relaxed">
                          Reason: <span className="italic">"{report.reason}"</span>
                        </p>
                        
                        {report.post && (
                          <div className="p-2.5 rounded bg-bg-secondary/40 border border-border-custom/50 text-[11px]">
                            Post: <Link href={`/blog/${report.post.slug}`} className="text-accent-gold font-serif italic hover:underline">"{report.post.title}"</Link>
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      {report.status === 'pending' && (
                        <div className="flex items-center gap-2 self-end md:self-center text-[10px]">
                          <button
                            onClick={() => handleResolveReport(report.id, 'resolved')}
                            className="px-3.5 py-1.5 rounded-full border border-red-500/25 bg-red-500/5 hover:bg-red-500/10 text-red-500 font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Remove Content</span>
                          </button>
                          
                          <button
                            onClick={() => handleResolveReport(report.id, 'dismissed')}
                            className="px-3.5 py-1.5 rounded-full border border-border-custom hover:border-text-primary bg-bg-base text-text-muted hover:text-text-primary font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Dismiss Report</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. Subscribers Tab */}
          {activeTab === 'subscribers' && (
            <div className="space-y-4 fade-in font-manrope">
              {subscribers.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border-custom rounded-xl text-text-muted text-sm">
                  No newsletter subscribers.
                </div>
              ) : (
                <div className="border border-border-custom rounded-xl overflow-hidden bg-bg-card text-xs">
                  <div className="bg-bg-secondary/60 border-b border-border-custom p-3 grid grid-cols-3 font-semibold text-text-primary uppercase tracking-wider">
                    <span>Subscriber Email</span>
                    <span>Date Joined</span>
                    <span>Status</span>
                  </div>
                  <div className="divide-y divide-border-custom">
                    {subscribers.map((sub, idx) => (
                      <div key={idx} className="p-3.5 grid grid-cols-3 text-text-muted">
                        <span className="font-semibold text-text-primary">{sub.email}</span>
                        <span>{new Date(sub.created_at).toLocaleDateString()}</span>
                        <span className="text-accent-green font-medium capitalize">{sub.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. Users list Tab */}
          {activeTab === 'users' && (
            <div className="space-y-5 fade-in font-manrope">
              {/* Header with Search Box */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-bg-card border border-border-custom p-4 rounded-xl">
                <div>
                  <h3 className="font-playfair text-base font-bold text-text-primary">
                    Sanctuary Accounts
                  </h3>
                  <p className="text-[10px] text-text-muted">
                    Manage permissions, review writers, or delete accounts.
                  </p>
                </div>
                
                <div className="relative max-w-xs w-full">
                  <input
                    type="text"
                    placeholder="Search by name, @username, email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-bg-base border border-border-custom rounded-lg pl-8 pr-3 py-2 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/40 text-xs"
                  />
                  <Users className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-text-muted" />
                </div>
              </div>

              {/* Profiles Table */}
              <div className="border border-border-custom rounded-xl overflow-hidden bg-bg-card text-xs">
                <div className="bg-bg-secondary/60 border-b border-border-custom p-3.5 grid grid-cols-1 md:grid-cols-5 font-semibold text-text-primary uppercase tracking-wider text-[10px]">
                  <span className="md:col-span-2">User Details</span>
                  <span className="hidden md:block">Writings</span>
                  <span className="hidden md:block">Engagement</span>
                  <span className="text-right md:text-left">Actions</span>
                </div>

                <div className="divide-y divide-border-custom">
                  {profiles
                    .filter((prof) => {
                      const q = searchQuery.toLowerCase().trim();
                      if (!q) return true;
                      return (
                        prof.full_name?.toLowerCase().includes(q) ||
                        prof.username.toLowerCase().includes(q) ||
                        prof.email?.toLowerCase().includes(q)
                      );
                    })
                    .map((prof) => {
                      // Calculate user metrics
                      const userPosts = posts.filter((p) => p.author_id === prof.id);
                      const publishedCount = userPosts.filter((p) => p.status === 'published').length;
                      const draftsCount = userPosts.filter((p) => p.status === 'draft').length;
                      const userComments = comments.filter((c) => c.user_id === prof.id).length;
                      const userLikes = reactions.filter((r) => userPosts.some((p) => p.id === r.post_id)).length;

                      return (
                        <div key={prof.id} className="p-4 grid grid-cols-1 md:grid-cols-5 items-center gap-4 text-text-muted">
                          {/* 1. User Details */}
                          <div className="md:col-span-2 space-y-1">
                            <div>
                              <span className="font-semibold text-text-primary text-sm pr-1.5">
                                {prof.full_name || 'Anonymous Writer'}
                              </span>
                              <span className="text-[10px] bg-bg-secondary border border-border-custom px-2 py-0.5 rounded text-text-muted font-semibold">
                                @{prof.username}
                              </span>
                            </div>
                            <p className="text-[10px]">{prof.email || 'No email provided'}</p>
                            <p className="text-[9px] text-text-muted/70">
                              Registered: {new Date(prof.created_at).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </p>
                          </div>

                          {/* 2. Writings Stats */}
                          <div className="space-y-0.5 text-xs">
                            <p>
                              Published: <span className="font-semibold text-text-primary">{publishedCount}</span>
                            </p>
                            <p>
                              Drafts: <span className="font-semibold text-text-primary">{draftsCount}</span>
                            </p>
                          </div>

                          {/* 3. Engagement Stats */}
                          <div className="space-y-0.5 text-xs">
                            <p>
                              Likes Recv: <span className="font-semibold text-text-primary">{userLikes}</span>
                            </p>
                            <p>
                              Comments: <span className="font-semibold text-text-primary">{userComments}</span>
                            </p>
                          </div>

                          {/* 4. Actions */}
                          <div className="flex items-center gap-4 justify-between md:justify-start">
                            <select
                              value={prof.role}
                              onChange={(e) => handleChangeRole(prof.id, e.target.value as any)}
                              className="bg-bg-base border border-[#C5A880]/30 rounded px-2.5 py-1 text-text-primary focus:outline-none font-semibold text-[10px] cursor-pointer"
                            >
                              <option value="user">User</option>
                              <option value="writer">Writer</option>
                              <option value="admin">Admin</option>
                            </select>

                            {prof.id !== 'user-lib-admin' ? (
                              <button
                                onClick={() => handleDeleteUser(prof.id)}
                                className="px-2.5 py-1 rounded bg-red-500/5 hover:bg-red-500/10 border border-red-500/20 text-red-500 hover:text-red-600 transition-all font-semibold flex items-center gap-1 cursor-pointer text-[10px]"
                                title="Permanently Delete Account"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            ) : (
                              <span className="text-[10px] text-accent-gold font-bold italic pl-1">
                                Principal
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {/* 4. Settings Tab */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="bg-bg-card border border-border-custom rounded-xl p-6 max-w-lg space-y-5 font-manrope text-xs fade-in">
              <h3 className="font-playfair text-base font-bold text-text-primary flex items-center gap-1.5 border-b border-border-custom pb-2">
                <Settings className="w-4 h-4 text-accent-gold" />
                <span>Global Sanctuary Settings</span>
              </h3>

              <div className="space-y-1">
                <label className="font-semibold text-text-muted">Landing Page Hero Tagline</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full bg-bg-base border border-border-custom rounded-lg p-2.5 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/40"
                />
              </div>

              <div className="flex items-center justify-between border-t border-border-custom pt-4">
                <div className="space-y-0.5">
                  <p className="font-semibold text-text-primary text-xs">Allow Public SignUp</p>
                  <p className="text-[10px] text-text-muted">Permit anyone to signup and create reader profiles.</p>
                </div>
                <input
                  type="checkbox"
                  checked={allowPublicSignup}
                  onChange={(e) => setAllowPublicSignup(e.target.checked)}
                  className="rounded border-border-custom text-accent-gold focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-t border-border-custom pt-4">
                <div className="space-y-0.5">
                  <p className="font-semibold text-text-primary text-xs">Enable Discussion Shelves</p>
                  <p className="text-[10px] text-text-muted">Turn on comment threads under all public writings.</p>
                </div>
                <input
                  type="checkbox"
                  checked={enableComments}
                  onChange={(e) => setEnableComments(e.target.checked)}
                  className="rounded border-border-custom text-accent-gold focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="flex justify-end pt-4 border-t border-border-custom">
                <button
                  type="submit"
                  className="px-5 py-2 bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base rounded-full font-bold transition-all cursor-pointer"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          )}

        </div>

      </main>

      <Footer />
    </div>
  );
}
