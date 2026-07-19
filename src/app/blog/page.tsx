'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '../../components/navigation/Header';
import Footer from '../../components/navigation/Footer';
import PostCard from '../../components/blog/PostCard';
import { dataService, Post } from '../../lib/data-service';
import { GridSkeleton } from '../../components/shared/Skeletons';
import { Search, Grid, List, SlidersHorizontal, BookOpen, Clock, Heart, ArrowLeft, ArrowRight } from 'lucide-react';

const CATEGORIES = ['All', 'Poems', 'Reflections', 'Short Stories', 'Letters', 'Quotes'];
const POPULAR_TAGS = ['Nature', 'Solitude', 'Midnight', 'Philosophy', 'Books', 'Mindfulness', 'Dreams', 'Silence'];

function BlogCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL state sync
  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  // Local state
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'latest' | 'oldest' | 'views' | 'likes'>('latest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;

  // Fetch all posts
  useEffect(() => {
    async function fetchPosts() {
      setLoading(true);
      try {
        const list = await dataService.getPosts({ status: 'published' });
        setPosts(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  // Filter and Sort logic
  useEffect(() => {
    let result = [...posts];

    // Category Filter
    if (category !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    // Tag Filter
    if (selectedTag) {
      result = result.filter(p => p.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase()));
    }

    // Search Query Filter
    if (search) {
      const term = search.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(term) ||
        p.excerpt.toLowerCase().includes(term) ||
        p.content.toLowerCase().includes(term) ||
        p.author?.full_name?.toLowerCase().includes(term)
      );
    }

    // Sort order
    if (sortBy === 'latest') {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    } else if (sortBy === 'views') {
      result.sort((a, b) => b.views_count - a.views_count);
    } else if (sortBy === 'likes') {
      result.sort((a, b) => b.likes_count - a.likes_count);
    }

    setFilteredPosts(result);
    setCurrentPage(1); // Reset page on filter change
  }, [posts, category, selectedTag, search, sortBy]);

  // Sync category state with search parameter modifications
  useEffect(() => {
    const catParam = searchParams.get('category') || 'All';
    setCategory(catParam);
  }, [searchParams]);

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setSelectedTag(null); // Reset tag filter on category switch
    const params = new URLSearchParams(window.location.search);
    if (cat === 'All') {
      params.delete('category');
    } else {
      params.set('category', cat);
    }
    router.push(`/blog?${params.toString()}`);
  };

  // Pagination calculation
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  return (
    <div className="flex-grow max-w-6xl w-full mx-auto px-4 py-12 space-y-10">
      
      {/* Page Title & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border-custom">
        <div className="space-y-1">
          <h1 className="font-playfair text-3xl md:text-4xl font-bold text-text-primary">Library Catalog</h1>
          <p className="font-manrope text-sm text-text-muted">Browse published poems, essays, and stories.</p>
        </div>

        {/* Global Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted/40" />
          <input
            type="text"
            placeholder="Search titles, authors, keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border-custom rounded-full bg-bg-card font-manrope text-sm text-text-primary placeholder:text-text-muted/40 focus:outline-none focus:ring-1 focus:ring-accent-gold/45 focus:border-accent-gold/45"
          />
        </div>
      </div>

      {/* Category Scroll Bar & Tools Panel */}
      <div className="flex flex-col gap-6">
        
        {/* Category Scroll Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-border-custom/50">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-1.5 rounded-full font-manrope text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                category === cat
                  ? 'bg-text-primary text-bg-base'
                  : 'bg-bg-card border border-border-custom text-text-muted hover:border-text-muted/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filters, Sorters & View Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-manrope text-xs">
          
          {/* Tags filters */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-text-muted flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Tags:
            </span>
            {POPULAR_TAGS.map(tag => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(isSelected ? null : tag)}
                  className={`px-2.5 py-1 rounded border text-[11px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-accent-gold bg-accent-gold/15 text-accent-gold'
                      : 'border-border-custom bg-bg-card text-text-muted hover:border-text-muted/30'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
            {selectedTag && (
              <button 
                onClick={() => setSelectedTag(null)} 
                className="text-red-500 hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sorters and Layout Switcher */}
          <div className="flex items-center justify-between sm:justify-end gap-6">
            <div className="flex items-center gap-2">
              <span className="text-text-muted">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-bg-card border border-border-custom rounded px-2.5 py-1 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/40 focus:border-accent-gold/45"
              >
                <option value="latest">Latest</option>
                <option value="oldest">Oldest</option>
                <option value="views">Most Viewed</option>
                <option value="likes">Most Liked</option>
              </select>
            </div>

            <div className="flex items-center border border-border-custom rounded-md overflow-hidden bg-bg-card">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-bg-secondary text-accent-gold' : 'text-text-muted hover:text-text-primary'}`}
                title="Grid Layout"
              >
                <Grid className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-border-custom" />
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-bg-secondary text-accent-gold' : 'text-text-muted hover:text-text-primary'}`}
                title="Minimalist List"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Catalog Display */}
      {loading ? (
        <GridSkeleton count={6} />
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border-custom rounded-xl font-manrope space-y-3">
          <BookOpen className="w-10 h-10 text-text-muted/30 mx-auto" />
          <p className="text-text-primary font-medium">No matches found in this shelf</p>
          <p className="text-text-muted text-xs">Try clearing tags or tweaking your search words.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Display */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 fade-in">
          {currentPosts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        /* Minimalist List Display */
        <div className="divide-y divide-border-custom border-y border-border-custom fade-in">
          {currentPosts.map(post => (
            <div key={post.id} className="py-6 hover:bg-bg-secondary/20 transition-all px-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="font-manrope text-[10px] uppercase font-bold tracking-widest text-accent-gold">
                  {post.category}
                </span>
                <Link href={`/blog/${post.slug}`}>
                  <h3 className="font-playfair text-xl font-bold text-text-primary hover:text-accent-gold transition-colors">
                    {post.title}
                  </h3>
                </Link>
                <p className="font-manrope text-xs text-text-muted line-clamp-1 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
              <div className="flex items-center gap-6 font-manrope text-xs text-text-muted whitespace-nowrap">
                <span>By {post.author?.full_name || post.author?.username}</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.reading_time} min</span>
                <span className="flex items-center gap-1 text-accent-gold/80"><Heart className="w-3.5 h-3.5 fill-accent-gold/5" />{post.likes_count}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-8 font-manrope text-sm">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-full border border-border-custom bg-bg-card text-text-muted hover:border-text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            aria-label="Previous Page"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <span className="text-text-muted">
            Page <strong className="text-text-primary">{currentPage}</strong> of <strong>{totalPages}</strong>
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-full border border-border-custom bg-bg-card text-text-muted hover:border-text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            aria-label="Next Page"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
}

export default function BlogCatalog() {
  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
      <Header />
      <Suspense fallback={<div className="max-w-6xl w-full mx-auto px-4 py-12"><GridSkeleton count={6} /></div>}>
        <BlogCatalogContent />
      </Suspense>
      <Footer />
    </div>
  );
}
