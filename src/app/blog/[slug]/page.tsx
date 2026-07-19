'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Header from '../../../components/navigation/Header';
import Footer from '../../../components/navigation/Footer';
import ReactionsBar from '../../../components/blog/ReactionsBar';
import CommentSystem from '../../../components/blog/CommentSystem';
import PostCard from '../../../components/blog/PostCard';
import { useAuth } from '../../../context/AuthContext';
import { dataService, Post } from '../../../lib/data-service';
import { DetailSkeleton } from '../../../components/shared/Skeletons';
import { 
  ArrowLeft, Clock, Calendar, Bookmark, BookmarkCheck, Share2, 
  Eye, Type, EyeOff, Check, Link2, ChevronLeft, ChevronRight 
} from 'lucide-react';

type FontSize = 'sm' | 'base' | 'lg' | 'xl';

export default function BlogPostDetail() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const slug = params.slug as string;

  const [post, setPost] = useState<Post | null>(null);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Custom states
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDistractionFree, setIsDistractionFree] = useState(false);
  const [fontSize, setFontSize] = useState<FontSize>('base');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>({});
  const [showShareTooltip, setShowShareTooltip] = useState(false);
  const [readLogged, setReadLogged] = useState(false);

  // Load post details
  useEffect(() => {
    async function loadPost() {
      setLoading(true);
      try {
        const item = await dataService.getPostBySlug(slug);
        if (!item) {
          router.push('/404');
          return;
        }
        setPost(item);

        // Fetch reactions
        const counts = await dataService.getReactionCounts(item.id);
        setReactionCounts(counts);

        // Increment Views
        await dataService.incrementPostViews(item.id);

        // Fetch bookmark status
        if (user) {
          const bookmarked = await dataService.isBookmarked(item.id, user.id);
          setIsBookmarked(bookmarked);
          // Add to reading history
          await dataService.addToHistory(user.id, item.id);
        }

        // Fetch all published posts to find prev/next/related
        const list = await dataService.getPosts({ status: 'published' });
        setAllPosts(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [slug, user, router]);

  // Scroll Progress and Read Logging
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight === 0) return;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(progress);

      // If user scrolls past 85% and we haven't logged a read yet, increment read count
      if (progress > 85 && !readLogged && post) {
        setReadLogged(true);
        dataService.incrementPostReads(post.id);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [post, readLogged]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
        <Header />
        <div className="py-12"><DetailSkeleton /></div>
        <Footer />
      </div>
    );
  }

  if (!post) return null;

  // Bookmarking handler
  const handleToggleBookmark = async () => {
    if (!user) {
      alert('Please sign in to bookmark posts.');
      return;
    }
    try {
      const bookmarked = await dataService.toggleBookmark(post.id, user.id);
      setIsBookmarked(bookmarked);
    } catch (err) {
      console.error(err);
    }
  };

  // Share handler
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowShareTooltip(true);
    setTimeout(() => setShowShareTooltip(false), 2000);
  };

  // Font Size Classes
  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm': return 'text-sm md:text-base';
      case 'base': return 'text-base md:text-lg';
      case 'lg': return 'text-lg md:text-xl';
      case 'xl': return 'text-xl md:text-2xl';
      default: return 'text-base md:text-lg';
    }
  };

  // Inline Font Size Style Overrides for CSS Specificity
  const getFontSizeStyles = () => {
    const isPoetry = post?.category.toLowerCase() === 'poems';
    switch (fontSize) {
      case 'sm':
        return { fontSize: isPoetry ? '1.05rem' : '0.95rem' };
      case 'base':
        return { fontSize: isPoetry ? '1.25rem' : '1.125rem' };
      case 'lg':
        return { fontSize: isPoetry ? '1.45rem' : '1.3rem' };
      case 'xl':
        return { fontSize: isPoetry ? '1.7rem' : '1.5rem' };
      default:
        return {};
    }
  };

  // Navigation: Find index of current post
  const currentIndex = allPosts.findIndex(p => p.id === post.id);
  const prevPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost = currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;

  // Related posts: Same category, exclude current post, limit 3
  const relatedPosts = allPosts
    .filter(p => p.category === post.category && p.id !== post.id)
    .slice(0, 3);

  const formattedDate = post.published_at
    ? new Date(post.published_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date(post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className={`flex flex-col min-h-screen bg-bg-base text-text-primary transition-all duration-300`}>
      {/* Scroll Progress Indicator */}
      <div 
        className="fixed top-0 left-0 h-1 bg-accent-gold z-50 transition-all duration-100" 
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Header hidden in Distraction-Free Mode */}
      {!isDistractionFree && <Header />}

      {/* Distraction Free Back Exit Button */}
      {isDistractionFree && (
        <button
          onClick={() => setIsDistractionFree(false)}
          className="fixed top-6 left-6 p-2 rounded-full border border-border-custom bg-bg-card hover:border-text-primary text-text-muted hover:text-text-primary transition-all z-50 flex items-center gap-1.5 font-manrope text-xs cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          <span>Show Layout</span>
        </button>
      )}

      {/* Reader Page Main Wrapper */}
      <main className={`flex-grow ${isDistractionFree ? 'py-16 md:py-24' : 'py-12'} transition-all duration-500`}>
        <div className="max-w-2xl mx-auto px-4 space-y-10">
          
          {/* Back Button & Reading Utilities (hidden in distraction-free) */}
          {!isDistractionFree && (
            <div className="flex items-center justify-between font-manrope text-xs text-text-muted border-b border-border-custom/50 pb-4">
              <Link href="/blog" className="hover:text-accent-gold flex items-center gap-1 transition-colors">
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Catalog</span>
              </Link>
              
              {/* Text Utilities Toolbar */}
              <div className="flex items-center gap-4">
                {/* Font adjustment button */}
                <div className="flex items-center gap-1.5 border border-border-custom bg-bg-card rounded-lg px-2 py-1">
                  <Type className="w-3.5 h-3.5" />
                  <button 
                    onClick={() => setFontSize('sm')} 
                    className={`px-1.5 rounded text-[10px] font-bold ${fontSize === 'sm' ? 'bg-bg-secondary text-accent-gold' : 'hover:text-text-primary'} cursor-pointer`}
                  >
                    A
                  </button>
                  <button 
                    onClick={() => setFontSize('base')} 
                    className={`px-1.5 rounded text-xs font-bold ${fontSize === 'base' ? 'bg-bg-secondary text-accent-gold' : 'hover:text-text-primary'} cursor-pointer`}
                  >
                    A
                  </button>
                  <button 
                    onClick={() => setFontSize('lg')} 
                    className={`px-1.5 rounded text-sm font-bold ${fontSize === 'lg' ? 'bg-bg-secondary text-accent-gold' : 'hover:text-text-primary'} cursor-pointer`}
                  >
                    A
                  </button>
                  <button 
                    onClick={() => setFontSize('xl')} 
                    className={`px-1.5 rounded text-base font-bold ${fontSize === 'xl' ? 'bg-bg-secondary text-accent-gold' : 'hover:text-text-primary'} cursor-pointer`}
                  >
                    A+
                  </button>
                </div>

                {/* Distraction free toggle */}
                <button
                  onClick={() => setIsDistractionFree(true)}
                  className="flex items-center gap-1 px-2.5 py-1 border border-border-custom bg-bg-card hover:border-text-primary rounded-lg cursor-pointer"
                  title="Distraction-Free Mode"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Quiet Mode</span>
                </button>
              </div>
            </div>
          )}

          {/* Post Header */}
          <header className="space-y-6 text-center">
            {/* Category */}
            <div className="font-manrope text-xs font-semibold tracking-widest uppercase text-accent-gold">
              {post.category}
            </div>

            {/* Title */}
            <h1 className="font-playfair text-3xl md:text-5xl font-bold tracking-tight leading-tight text-text-primary max-w-xl mx-auto">
              {post.title}
            </h1>

            {/* Author info & Metadata */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-manrope text-text-muted pt-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-accent-gold/10 text-accent-gold flex items-center justify-center font-playfair font-bold text-[10px]">
                  {post.author?.full_name?.charAt(0) || 'A'}
                </div>
                <span className="font-semibold text-text-primary">{post.author?.full_name || post.author?.username}</span>
              </div>
              <span className="w-1 h-1 bg-border-custom rounded-full" />
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formattedDate}</span>
              <span className="w-1 h-1 bg-border-custom rounded-full" />
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.reading_time} min read</span>
              <span className="w-1 h-1 bg-border-custom rounded-full" />
              <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.views_count} views</span>
            </div>
          </header>

          {/* Reading content block */}
          <article 
            style={getFontSizeStyles()}
            className={`prose-content transition-all duration-300 selection:bg-accent-gold/25 selection:text-text-primary ${getFontSizeClass()} ${
              post.category.toLowerCase() === 'poems' ? 'poetry-content text-center py-6' : 'leading-relaxed text-justify'
            }`}
          >
            {/* Split paragraphs or markdown parsing */}
            {post.content.split('\n\n').map((para, i) => {
              if (para.startsWith('>')) {
                // blockquote format
                const quoteText = para.replace(/^>\s*/, '');
                return (
                  <blockquote key={i} className="my-6">
                    {quoteText}
                  </blockquote>
                );
              }
              if (para.startsWith('###')) {
                return (
                  <h3 key={i} className="font-playfair text-xl md:text-2xl font-bold text-text-primary mt-8 mb-4">
                    {para.replace(/^###\s*/, '')}
                  </h3>
                );
              }
              return (
                <p key={i} className="mb-6">
                  {para}
                </p>
              );
            })}
          </article>

          {/* Social Toolbar & Bookmark button */}
          <div className="flex items-center justify-between pt-6 border-t border-border-custom font-manrope text-xs text-text-muted">
            <div className="flex items-center gap-3">
              <button
                onClick={handleCopyLink}
                className="p-2 rounded-full border border-border-custom hover:border-text-primary transition-colors flex items-center justify-center relative cursor-pointer"
                title="Copy Link"
              >
                {showShareTooltip ? <Check className="w-4 h-4 text-accent-green" /> : <Link2 className="w-4 h-4" />}
                {showShareTooltip && (
                  <span className="absolute -top-8 bg-text-primary text-bg-base px-2 py-0.5 rounded text-[10px] font-medium">Copied!</span>
                )}
              </button>
              
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`"${post.title}" by ${post.author?.full_name || post.author?.username}`)}&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-full border border-border-custom hover:border-text-primary transition-colors flex items-center justify-center cursor-pointer"
                title="Share on Twitter"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
            </div>

            <button
              onClick={handleToggleBookmark}
              className={`px-4 py-1.5 rounded-full border flex items-center gap-1.5 font-semibold transition-all cursor-pointer ${
                isBookmarked 
                  ? 'bg-accent-gold/10 border-accent-gold text-accent-gold' 
                  : 'bg-bg-card border-border-custom hover:border-text-primary text-text-muted hover:text-text-primary'
              }`}
            >
              {isBookmarked ? (
                <>
                  <BookmarkCheck className="w-4 h-4" />
                  <span>Bookmarked</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>Bookmark</span>
                </>
              )}
            </button>
          </div>

          {/* Emotional Reactions Component */}
          <ReactionsBar postId={post.id} initialCounts={reactionCounts} />

          {/* Comment Section (hidden in distraction-free) */}
          {!isDistractionFree && <CommentSystem postId={post.id} />}

          {/* Chronological Next/Prev post switcher (hidden in distraction-free) */}
          {!isDistractionFree && (prevPost || nextPost) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border-custom pt-8 font-manrope">
              {prevPost ? (
                <Link 
                  href={`/blog/${prevPost.slug}`}
                  className="p-4 border border-border-custom hover:border-accent-gold/30 rounded-xl bg-bg-card flex items-center gap-3 transition-all group"
                >
                  <ChevronLeft className="w-5 h-5 text-accent-gold transition-transform group-hover:-translate-x-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-text-muted">Previous Text</span>
                    <p className="text-sm font-playfair font-bold text-text-primary line-clamp-1 group-hover:text-accent-gold transition-colors">{prevPost.title}</p>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {nextPost ? (
                <Link 
                  href={`/blog/${nextPost.slug}`}
                  className="p-4 border border-border-custom hover:border-accent-gold/30 rounded-xl bg-bg-card flex items-center justify-between gap-3 transition-all group text-right"
                >
                  <div className="space-y-0.5 text-left sm:text-right">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-text-muted">Next Text</span>
                    <p className="text-sm font-playfair font-bold text-text-primary line-clamp-1 group-hover:text-accent-gold transition-colors">{nextPost.title}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-accent-gold transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <div />
              )}
            </div>
          )}

          {/* Related writings grid (hidden in distraction-free) */}
          {!isDistractionFree && relatedPosts.length > 0 && (
            <div className="space-y-6 pt-10 border-t border-border-custom">
              <h3 className="font-playfair text-xl font-bold text-text-primary">Related Writings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {relatedPosts.slice(0, 2).map(p => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            </div>
          )}

        </div>
      </main>

      {!isDistractionFree && <Footer />}
    </div>
  );
}
