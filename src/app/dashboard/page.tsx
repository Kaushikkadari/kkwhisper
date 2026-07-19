'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '../../components/navigation/Header';
import Footer from '../../components/navigation/Footer';
import { useAuth } from '../../context/AuthContext';
import { dataService, Post } from '../../lib/data-service';
import { 
  Plus, Edit3, Trash2, Eye, Heart, BookOpen, Users, 
  Search, BookOpenCheck, BarChart3, Settings, ShieldAlert 
} from 'lucide-react';

export default function WriterDashboard() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'published' | 'drafts'>('published');

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth');
      } else if (profile && profile.role === 'admin') {
        router.push('/admin');
      }
    }
  }, [user, profile, authLoading, router]);

  const loadUserPosts = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await dataService.getPosts({ authorId: user.id });
      setPosts(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadUserPosts();
    }
  }, [user]);

  const handleDeletePost = async (id: string) => {
    if (!confirm('Are you sure you want to permanently remove this writing?')) return;
    try {
      await dataService.deletePost(id);
      await loadUserPosts();
    } catch (err) {
      console.error(err);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
        <Header />
        <div className="flex-grow flex items-center justify-center font-manrope text-sm text-text-muted">
          <div className="w-5 h-5 border-2 border-accent-gold border-t-transparent rounded-full animate-spin mr-2" />
          <span>Opening dashboard shelves...</span>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  // Filter posts by status and search
  const filtered = posts.filter(p => {
    const matchesStatus = p.status === (activeTab === 'published' ? 'published' : 'draft');
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
                          p.excerpt.toLowerCase().includes(search.toLowerCase()) ||
                          p.category.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Calculate totals
  const totalViews = posts.reduce((sum, p) => sum + p.views_count, 0);
  const totalReads = posts.reduce((sum, p) => sum + p.reads_count, 0);
  const totalLikes = posts.reduce((sum, p) => sum + p.likes_count, 0);
  const followersCount = profile?.followers_count || 0;

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
      <Header />

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-12 space-y-12">
        
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-border-custom pb-6">
          <div className="space-y-1">
            <h1 className="font-playfair text-3xl font-bold text-text-primary">Writer Sanctuary</h1>
            <p className="font-manrope text-sm text-text-muted">
              Welcome back, <span className="font-semibold text-text-primary">{profile?.full_name || user.username}</span>. What are you writing tonight?
            </p>
          </div>

          <div className="flex items-center gap-3">
            {profile?.role === 'admin' && (
              <Link
                href="/admin"
                className="px-4 py-2 border border-red-500/25 bg-red-500/5 hover:bg-red-500/10 text-red-500 rounded-full font-manrope text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Admin Controls</span>
              </Link>
            )}
            
            <Link
              href="/dashboard/write"
              className="px-5 py-2 bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base rounded-full font-manrope text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Write New Text</span>
            </Link>
          </div>
        </div>

        {/* Analytics Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Views */}
          <div className="bg-bg-card border border-border-custom rounded-xl p-5 space-y-3 shadow-sm">
            <div className="flex justify-between items-center text-text-muted">
              <span className="font-manrope text-xs font-semibold uppercase tracking-wider">Views</span>
              <Eye className="w-4 h-4 text-accent-blue" />
            </div>
            <p className="font-playfair text-2xl md:text-3xl font-bold text-text-primary">{totalViews}</p>
          </div>

          {/* Card 2: Reads */}
          <div className="bg-bg-card border border-border-custom rounded-xl p-5 space-y-3 shadow-sm">
            <div className="flex justify-between items-center text-text-muted">
              <span className="font-manrope text-xs font-semibold uppercase tracking-wider">Reads</span>
              <BookOpenCheck className="w-4 h-4 text-accent-green" />
            </div>
            <p className="font-playfair text-2xl md:text-3xl font-bold text-text-primary">{totalReads}</p>
          </div>

          {/* Card 3: Likes */}
          <div className="bg-bg-card border border-border-custom rounded-xl p-5 space-y-3 shadow-sm">
            <div className="flex justify-between items-center text-text-muted">
              <span className="font-manrope text-xs font-semibold uppercase tracking-wider">Likes</span>
              <Heart className="w-4 h-4 text-red-500 fill-red-500/5" />
            </div>
            <p className="font-playfair text-2xl md:text-3xl font-bold text-text-primary">{totalLikes}</p>
          </div>

          {/* Card 4: Followers */}
          <div className="bg-bg-card border border-border-custom rounded-xl p-5 space-y-3 shadow-sm">
            <div className="flex justify-between items-center text-text-muted">
              <span className="font-manrope text-xs font-semibold uppercase tracking-wider">Followers</span>
              <Users className="w-4 h-4 text-accent-gold" />
            </div>
            <p className="font-playfair text-2xl md:text-3xl font-bold text-text-primary">{followersCount}</p>
          </div>

        </section>

        {/* Analytics Growth Chart */}
        <section className="bg-bg-card border border-border-custom rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-border-custom pb-4">
            <h2 className="font-playfair text-lg font-bold text-text-primary flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-accent-gold" />
              <span>Library Growth Analytics</span>
            </h2>
            <span className="font-manrope text-[10px] text-text-muted uppercase tracking-wider">Last 6 Months (Simulated)</span>
          </div>

          {/* Premium Custom SVG graph */}
          <div className="relative w-full h-48 md:h-64 flex items-end">
            <svg viewBox="0 0 600 240" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C5A880" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#C5A880" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="readsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4E7C62" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#4E7C62" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="60" x2="600" y2="60" stroke="currentColor" className="text-border-custom/50" strokeWidth="0.5" strokeDasharray="4 4" />
              <line x1="0" y1="120" x2="600" y2="120" stroke="currentColor" className="text-border-custom/50" strokeWidth="0.5" strokeDasharray="4 4" />
              <line x1="0" y1="180" x2="600" y2="180" stroke="currentColor" className="text-border-custom/50" strokeWidth="0.5" strokeDasharray="4 4" />
              <line x1="0" y1="238" x2="600" y2="238" stroke="currentColor" className="text-border-custom" strokeWidth="0.5" />

              {/* Views area & line */}
              <path d="M 0 200 Q 120 180 240 140 T 480 80 T 600 50 L 600 240 L 0 240 Z" fill="url(#viewsGrad)" />
              <path d="M 0 200 Q 120 180 240 140 T 480 80 T 600 50" fill="none" stroke="#C5A880" strokeWidth="2.5" strokeLinecap="round" />

              {/* Reads area & line */}
              <path d="M 0 220 Q 120 200 240 170 T 480 120 T 600 90 L 600 240 L 0 240 Z" fill="url(#readsGrad)" />
              <path d="M 0 220 Q 120 200 240 170 T 480 120 T 600 90" fill="none" stroke="#4E7C62" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 2" />
            </svg>
            
            {/* Chart Legend */}
            <div className="absolute top-2 right-2 flex gap-4 text-[10px] font-manrope font-semibold">
              <span className="flex items-center gap-1 text-accent-gold">
                <span className="w-3 h-1 bg-accent-gold rounded" /> Views
              </span>
              <span className="flex items-center gap-1 text-accent-green">
                <span className="w-3 h-1 bg-accent-green rounded" /> Reads
              </span>
            </div>
          </div>
          
          {/* Axis Labels */}
          <div className="flex justify-between text-[10px] font-manrope text-text-muted pt-1 px-1">
            <span>Feb</span>
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
            <span>Jul</span>
          </div>
        </section>

        {/* Texts Management Area */}
        <section className="space-y-6">
          
          {/* Tabs and Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-custom pb-2 font-manrope">
            {/* Tab switchers */}
            <div className="flex gap-6 text-sm font-semibold">
              <button
                onClick={() => setActiveTab('published')}
                className={`pb-2 relative cursor-pointer ${
                  activeTab === 'published' ? 'text-accent-gold font-bold' : 'text-text-muted'
                }`}
              >
                Published Works ({posts.filter(p => p.status === 'published').length})
                {activeTab === 'published' && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />
                )}
              </button>
              
              <button
                onClick={() => setActiveTab('drafts')}
                className={`pb-2 relative cursor-pointer ${
                  activeTab === 'drafts' ? 'text-accent-gold font-bold' : 'text-text-muted'
                }`}
              >
                Drafts ({posts.filter(p => p.status === 'draft').length})
                {activeTab === 'drafts' && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />
                )}
              </button>
            </div>

            {/* Quick search inside dashboard */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted/40" />
              <input
                type="text"
                placeholder="Search writings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 border border-border-custom rounded-full bg-bg-card font-manrope text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/40 focus:border-accent-gold/45"
              />
            </div>
          </div>

          {/* Texts Listing */}
          {filtered.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-border-custom rounded-xl font-manrope text-sm text-text-muted space-y-2">
              <BookOpen className="w-8 h-8 text-text-muted/30 mx-auto" />
              <p>No writings found here.</p>
              <Link href="/dashboard/write" className="text-accent-gold hover:underline text-xs font-semibold">
                Start writing a new story or poem.
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border-custom border-b border-border-custom">
              {filtered.map(post => (
                <div 
                  key={post.id} 
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-manrope transition-all hover:bg-bg-secondary/15 px-2"
                >
                  <div className="space-y-1 max-w-xl">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-accent-gold">
                      {post.category}
                    </span>
                    <h3 className="font-playfair text-lg font-bold text-text-primary">{post.title}</h3>
                    <p className="text-xs text-text-muted line-clamp-1 leading-relaxed">{post.excerpt}</p>
                    <p className="text-[10px] text-text-muted">
                      Created: {new Date(post.created_at).toLocaleDateString()} &middot; Last updated: {new Date(post.updated_at).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-3 self-end sm:self-center">
                    {post.status === 'published' && (
                      <Link 
                        href={`/blog/${post.slug}`}
                        className="p-2 border border-border-custom rounded-full text-text-muted hover:text-text-primary hover:border-text-primary transition-all"
                        title="View writing"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    )}

                    <Link 
                      href={`/dashboard/write?id=${post.id}`}
                      className="p-2 border border-border-custom rounded-full text-text-muted hover:text-accent-gold hover:border-accent-gold/40 transition-all"
                      title="Edit writing"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Link>

                    <button 
                      onClick={() => handleDeletePost(post.id)}
                      className="p-2 border border-border-custom rounded-full text-text-muted hover:text-red-500 hover:border-red-500/30 transition-all cursor-pointer"
                      title="Delete writing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </section>

      </main>

      <Footer />
    </div>
  );
}
