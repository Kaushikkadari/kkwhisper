'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '../components/navigation/Header';
import Footer from '../components/navigation/Footer';
import PostCard from '../components/blog/PostCard';
import { dataService, Post } from '../lib/data-service';
import { GridSkeleton } from '../components/shared/Skeletons';
import { BookOpen, Sparkles, BookOpenCheck, RefreshCw, Quote, ArrowRight } from 'lucide-react';

const CATEGORIES = [
  { name: 'Poems', desc: 'Verses on love, solitude, and silence', count: 18, color: 'border-amber-500/20 text-amber-500 bg-amber-500/5' },
  { name: 'Reflections', desc: 'Slow thoughts on life and philosophy', count: 12, color: 'border-blue-500/20 text-blue-500 bg-blue-500/5' },
  { name: 'Short Stories', desc: 'Immersive voyages into fictional lands', count: 8, color: 'border-green-500/20 text-green-600 bg-green-500/5' },
  { name: 'Letters', desc: 'Intimate epistles addressed to no one', count: 6, color: 'border-purple-500/20 text-purple-400 bg-purple-500/5' },
  { name: 'Quotes', desc: 'Short phrases that contain our silences', count: 15, color: 'border-rose-500/20 text-rose-500 bg-rose-500/5' }
];

export default function Home() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [featuredPost, setFeaturedPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Helper to count published posts by category dynamically
  const getCategoryCount = (categoryName: string) => {
    if (loading) {
      const fallback = CATEGORIES.find(c => c.name === categoryName);
      return fallback ? fallback.count : 0;
    }
    return posts.filter(p => p.category.toLowerCase() === categoryName.toLowerCase()).length;
  };

  useEffect(() => {
    async function loadData() {
      try {
        const allPosts = await dataService.getPosts({ status: 'published' });
        setPosts(allPosts);
        
        // Pick post-2 (The Art of Slow Reading) as featured or fallback to first
        const featured = allPosts.find(p => p.slug === 'the-art-of-slow-reading') || allPosts[0] || null;
        setFeaturedPost(featured);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleRandomPoem = () => {
    const poems = posts.filter(p => p.category.toLowerCase() === 'poems');
    const pool = poems.length > 0 ? poems : posts;
    if (pool.length === 0) return;
    const randomPost = pool[Math.floor(Math.random() * pool.length)];
    router.push(`/blog/${randomPost.slug}`);
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    try {
      await dataService.subscribeNewsletter(newsletterEmail);
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32 border-b border-border-custom bg-gradient-to-b from-bg-secondary/40 to-transparent">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#C5A880_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6 md:space-y-8 fade-in">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent-gold/20 bg-accent-gold/5 text-accent-gold text-xs font-manrope">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Enter the Sanctuary of Silence</span>
          </div>
          
          <h1 className="font-playfair text-4xl md:text-6xl font-bold tracking-tight leading-tight text-text-primary">
            Whispers of the Library
          </h1>
          
          <p className="font-cormorant text-lg md:text-2xl text-text-muted italic max-w-2xl mx-auto leading-relaxed">
            "A home for poems, reflections, stories, and the emotions we struggle to put into words."
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link 
              href="/blog" 
              className="w-full sm:w-auto px-8 py-3 rounded-full bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base font-manrope text-sm font-semibold transition-all duration-300 shadow-sm flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Start Reading</span>
            </Link>
            
            <button 
              onClick={handleRandomPoem}
              className="w-full sm:w-auto px-8 py-3 rounded-full border border-border-custom bg-bg-card text-text-muted hover:border-accent-gold hover:text-accent-gold font-manrope text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Random Poem</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quote of the Day */}
      <section className="py-12 border-b border-border-custom bg-bg-card">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
          <Quote className="w-8 h-8 text-accent-gold/40 mx-auto" />
          <p className="font-cormorant text-xl md:text-2xl italic leading-relaxed text-text-primary">
            "We shape our words to contain our silence. If we read too fast, we miss the silence altogether."
          </p>
          <div className="font-manrope text-xs text-accent-gold tracking-widest uppercase font-semibold">
            Quote of the Day
          </div>
        </div>
      </section>

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-16 space-y-24">
        
        {/* Featured Writing Section */}
        {featuredPost && (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-border-custom pb-4">
              <h2 className="font-playfair text-2xl font-bold tracking-tight text-text-primary">Featured Text</h2>
              <span className="font-manrope text-xs text-text-muted uppercase tracking-widest">Recommended Shelf</span>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 border border-border-custom rounded-2xl overflow-hidden bg-bg-card hover:border-accent-gold/30 transition-all duration-300">
              <div className="lg:col-span-3 p-8 md:p-12 flex flex-col justify-between space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-4 text-xs font-manrope text-accent-gold uppercase tracking-wider font-semibold">
                    <span>{featuredPost.category}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-border-custom" />
                    <span>{featuredPost.reading_time} min read</span>
                  </div>
                  
                  <Link href={`/blog/${featuredPost.slug}`}>
                    <h3 className="font-playfair text-3xl md:text-4xl font-bold hover:text-accent-gold transition-colors leading-tight text-text-primary">
                      {featuredPost.title}
                    </h3>
                  </Link>
                  
                  <p className="font-manrope text-text-muted leading-relaxed text-sm md:text-base">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border-custom">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent-gold/10 text-accent-gold flex items-center justify-center font-playfair font-bold text-sm">
                      {featuredPost.author?.full_name?.charAt(0) || 'A'}
                    </div>
                    <div className="font-manrope text-sm">
                      <p className="font-semibold text-text-primary">{featuredPost.author?.full_name || 'Anonymous'}</p>
                      <p className="text-xs text-text-muted">Writer</p>
                    </div>
                  </div>

                  <Link 
                    href={`/blog/${featuredPost.slug}`}
                    className="font-manrope text-xs font-semibold text-accent-gold hover:underline flex items-center gap-1.5 group"
                  >
                    <span>Read Full Text</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>

              {/* Cover Image Placeholder with aesthetic styling */}
              <div className="lg:col-span-2 bg-bg-secondary flex flex-col justify-center items-center p-12 border-t lg:border-t-0 lg:border-l border-border-custom relative min-h-[300px]">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-gold/5 via-transparent to-accent-blue/5 pointer-events-none" />
                <BookOpenCheck className="w-16 h-16 text-accent-gold/30 mb-4" />
                <span className="font-cormorant italic text-sm text-text-muted">Placed on shelves in {new Date(featuredPost.published_at || featuredPost.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
          </section>
        )}

        {/* Latest Post Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-border-custom pb-4">
            <h2 className="font-playfair text-2xl font-bold tracking-tight text-text-primary">Latest Additions</h2>
            <Link href="/blog" className="font-manrope text-xs text-accent-gold font-semibold hover:underline flex items-center gap-1">
              <span>View All Shelves</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <GridSkeleton count={3} />
          ) : posts.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border-custom rounded-xl font-manrope text-sm text-text-muted">
              No writings are placed in the library yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.slice(0, 3).map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>

        {/* Categories Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-border-custom pb-4">
            <h2 className="font-playfair text-2xl font-bold tracking-tight text-text-primary">Explore by Category</h2>
            <span className="font-manrope text-xs text-text-muted uppercase tracking-widest font-semibold">Dewey Classification</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat, idx) => (
              <Link 
                key={idx} 
                href={`/blog?category=${encodeURIComponent(cat.name)}`}
                className={`p-6 border rounded-xl flex flex-col justify-between gap-4 transition-all duration-300 hover:shadow-md hover:border-accent-gold/40 hover:-translate-y-0.5 group ${cat.color}`}
              >
                <div className="space-y-2">
                  <h3 className="font-playfair text-lg font-bold text-text-primary group-hover:text-accent-gold transition-colors">{cat.name}</h3>
                  <p className="font-manrope text-[11px] text-text-muted leading-relaxed line-clamp-2">{cat.desc}</p>
                </div>
                <div className="font-manrope text-[10px] uppercase font-bold tracking-widest text-text-muted flex items-center justify-between">
                  <span>Explore</span>
                  <span>{getCategoryCount(cat.name)} {getCategoryCount(cat.name) === 1 ? 'text' : 'texts'}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Circular Callout Newsletter */}
        <section className="border border-border-custom rounded-2xl p-8 md:p-12 bg-gradient-to-r from-bg-secondary/40 via-bg-card to-bg-secondary/20 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-gold/5 rounded-full blur-3xl pointer-events-none" />
          <div className="space-y-4 max-w-md text-center md:text-left">
            <h2 className="font-playfair text-2xl md:text-3xl font-bold text-text-primary">Join the Reading Circle</h2>
            <p className="font-manrope text-sm text-text-muted leading-relaxed">
              We send out single handwritten-style letters twice a month. Inside are reflections, stories, and poems that won't be published anywhere else.
            </p>
          </div>

          {newsletterSubscribed ? (
            <div className="bg-accent-green/5 border border-accent-green/20 text-accent-green p-4 rounded-xl font-manrope text-sm text-center">
              Thank you. You have been added to the letters.
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="email@example.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
                className="w-full md:w-64 px-4 py-2.5 border border-border-custom rounded-full bg-bg-card font-manrope text-sm text-text-primary placeholder:text-text-muted/40 focus:outline-none focus:ring-1 focus:ring-accent-gold/40 focus:border-accent-gold/40 transition-all"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base transition-all font-manrope text-sm font-semibold cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </section>

      </main>

      <Footer />
    </div>
  );
}
