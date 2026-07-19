'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '../../../components/navigation/Header';
import Footer from '../../../components/navigation/Footer';
import { useAuth } from '../../../context/AuthContext';
import { dataService, Post } from '../../../lib/data-service';
import { useAutoSave } from '../../../hooks/useAutoSave';
import { 
  ArrowLeft, Save, Eye, Edit2, UploadCloud, 
  HelpCircle, CheckCircle, RefreshCw, FileText 
} from 'lucide-react';

const CATEGORIES = ['Poems', 'Reflections', 'Short Stories', 'Letters', 'Quotes'];

function WritingStudioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile, loading: authLoading } = useAuth();
  const postId = searchParams.get('id');

  // Editor states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('Poems');
  const [tagsInput, setTagsInput] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [loading, setLoading] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  
  // Word & character stats
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [readingTime, setReadingTime] = useState(1);

  // Auth redirect
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth');
      } else if (profile && profile.role === 'admin') {
        router.push('/admin');
      }
    }
  }, [user, profile, authLoading, router]);

  // Load existing post if in edit mode
  useEffect(() => {
    if (postId && user) {
      const loadPostData = async () => {
        setLoading(true);
        try {
          const list = await dataService.getPosts({ authorId: user.id });
          const existing = list.find(p => p.id === postId);
          if (existing) {
            setTitle(existing.title);
            setContent(existing.content);
            setExcerpt(existing.excerpt);
            setCategory(existing.category);
            setTagsInput(existing.tags.join(', '));
            setStatus(existing.status);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      loadPostData();
    }
  }, [postId, user]);

  // Calculate statistics
  useEffect(() => {
    const text = content.trim();
    const words = text === '' ? 0 : text.split(/\s+/).length;
    const chars = content.length;
    const readTime = Math.max(1, Math.round(words / 200));

    setWordCount(words);
    setCharCount(chars);
    setReadingTime(readTime);
  }, [content]);

  // Save changes handler (used by auto-save and manual save)
  const saveDraft = useCallback(async (currentValues: {
    title: string;
    content: string;
    excerpt: string;
    category: string;
    tagsInput: string;
  }) => {
    if (!user || !currentValues.title.trim()) return;

    const tags = currentValues.tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    const slug = currentValues.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const postData = {
      author_id: user.id,
      title: currentValues.title,
      slug,
      content: currentValues.content,
      excerpt: currentValues.excerpt || currentValues.content.slice(0, 150),
      cover_image: null,
      status: status as 'draft' | 'published', // maintain current draft/publish status
      category: currentValues.category,
      tags,
      word_count: wordCount,
      character_count: charCount,
      reading_time: readingTime,
      published_at: status === 'published' ? new Date().toISOString() : null
    };

    try {
      if (postId) {
        // Update
        await dataService.updatePost(postId, postData);
      } else {
        // Create new
        const created = await dataService.createPost(postData);
        // Replace URL to switch to edit mode silently
        const params = new URLSearchParams(window.location.search);
        params.set('id', created.id);
        router.replace(`/dashboard/write?${params.toString()}`);
      }
    } catch (err) {
      console.error('Save error:', err);
    }
  }, [user, postId, status, wordCount, charCount, readingTime, router]);

  // Hook up background auto save
  const savePayload = { title, content, excerpt, category, tagsInput };
  const { isSaving, lastSaved } = useAutoSave(savePayload, saveDraft, 3000);

  // Manual Publish Handler
  const handlePublishToggle = async () => {
    if (!title.trim() || !content.trim()) {
      alert('Please fill in title and contents before changing status.');
      return;
    }
    const nextStatus = status === 'published' ? 'draft' : 'published';
    setStatus(nextStatus);

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const postData = {
      author_id: user!.id,
      title,
      slug,
      content,
      excerpt: excerpt || content.slice(0, 150),
      cover_image: null,
      status: nextStatus as 'draft' | 'published',
      category,
      tags,
      word_count: wordCount,
      character_count: charCount,
      reading_time: readingTime,
      published_at: nextStatus === 'published' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    };

    setLoading(true);
    try {
      if (postId) {
        await dataService.updatePost(postId, postData);
      } else {
        await dataService.createPost(postData);
      }
      alert(nextStatus === 'published' ? 'Writings placed on public shelves!' : 'Post returned to private drafts.');
      router.push('/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Basic client side markdown processor
  const renderPreviewMarkdown = (text: string) => {
    return text.split('\n\n').map((block, i) => {
      if (block.startsWith('###')) {
        return <h3 key={i} className="font-playfair text-xl md:text-2xl font-bold mt-6 mb-3 text-text-primary">{block.replace(/^###\s*/, '')}</h3>;
      }
      if (block.startsWith('>')) {
        return <blockquote key={i} className="font-serif italic border-l-4 border-accent-gold pl-4 py-1 my-4 text-text-muted">{block.replace(/^>\s*/, '')}</blockquote>;
      }
      return <p key={i} className="mb-4 leading-relaxed">{block}</p>;
    });
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
        <Header />
        <div className="flex-grow flex items-center justify-center font-manrope text-sm text-text-muted">
          <RefreshCw className="w-5 h-5 animate-spin mr-2 text-accent-gold" />
          <span>Opening writing desk...</span>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary transition-all duration-300">
      <Header />

      {/* Saving Banner / Editor Actions */}
      <div className="border-b border-border-custom bg-bg-secondary/40 py-3.5">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-manrope text-xs text-text-muted">
          
          {/* Back link & saving indicators */}
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="hover:text-accent-gold flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" />
              <span>Sanctuary Dashboard</span>
            </Link>
            
            <span className="w-1.5 h-1.5 bg-border-custom rounded-full" />
            
            {isSaving ? (
              <span className="flex items-center gap-1.5 text-accent-gold font-medium animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Auto-saving draft...</span>
              </span>
            ) : lastSaved ? (
              <span className="flex items-center gap-1 text-accent-green">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Draft saved at {lastSaved}</span>
              </span>
            ) : (
              <span>Draft untouched</span>
            )}
          </div>

          {/* Toggle options */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPreview(!isPreview)}
              className="px-3.5 py-1.5 border border-border-custom rounded-full hover:border-text-primary bg-bg-card hover:text-text-primary transition-all flex items-center gap-1 cursor-pointer"
            >
              {isPreview ? (
                <>
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Editor Desk</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Page</span>
                </>
              )}
            </button>

            <button
              onClick={handlePublishToggle}
              className={`px-5 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                status === 'published'
                  ? 'bg-accent-gold/15 text-accent-gold border border-accent-gold hover:bg-accent-gold/25'
                  : 'bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base'
              }`}
            >
              {status === 'published' ? 'Unpublish Text' : 'Publish Text'}
            </button>
          </div>

        </div>
      </div>

      {/* Editor Body */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Editor Inputs */}
        <div className="lg:col-span-3 space-y-6">
          {isPreview ? (
            /* Rendered Markdown Preview Area */
            <div className="bg-bg-card border border-border-custom rounded-xl p-8 md:p-12 min-h-[500px] space-y-6 fade-in">
              <div className="text-center space-y-4">
                <span className="font-manrope text-xs font-semibold tracking-wider text-accent-gold uppercase">{category}</span>
                <h1 className="font-playfair text-3xl md:text-5xl font-bold leading-tight text-text-primary">{title || 'Untitled text'}</h1>
              </div>
              
              <div className="border-t border-border-custom/50 my-6" />
              
              <div className={`prose-content ${category.toLowerCase() === 'poems' ? 'poetry-content text-center' : 'text-justify'}`}>
                {content ? renderPreviewMarkdown(content) : <p className="text-text-muted italic text-center">No words written yet...</p>}
              </div>
            </div>
          ) : (
            /* Writing Editor Form */
            <div className="space-y-6">
              {/* Title input */}
              <input
                type="text"
                placeholder="Title of your writing..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full font-playfair text-3xl md:text-4xl font-bold border-none bg-transparent outline-none placeholder:text-text-muted/40 focus:ring-0 text-text-primary"
              />
              
              {/* Content text */}
              <textarea
                placeholder="Start writing... (Supports Markdown headers with '###' and quotes with '>')"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className={`w-full min-h-[400px] border-none bg-transparent outline-none placeholder:text-text-muted/40 focus:ring-0 text-text-primary ${
                  category.toLowerCase() === 'poems' ? 'font-serif text-center text-lg italic tracking-wide leading-relaxed' : 'font-sans text-base leading-relaxed'
                }`}
              />
            </div>
          )}
        </div>

        {/* Sidebar Configuration Panel */}
        <aside className="space-y-6 font-manrope">
          <div className="bg-bg-card border border-border-custom rounded-xl p-5 space-y-6 shadow-sm">
            
            <h3 className="font-playfair text-base font-bold text-text-primary border-b border-border-custom pb-2 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-accent-gold" />
              <span>Writings Configuration</span>
            </h3>

            {/* Category selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-text-muted uppercase">Dewey Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-bg-base border border-border-custom rounded-lg p-2.5 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Excerpt */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-text-muted uppercase">Brief Excerpt</label>
              <textarea
                placeholder="A short summary of this text for catalog summaries..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={3}
                className="w-full bg-bg-base border border-border-custom rounded-lg p-2.5 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45"
              />
            </div>

            {/* Tags comma split */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-text-muted uppercase">Indexing Tags</label>
              <input
                type="text"
                placeholder="solitude, midnight, stars"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full bg-bg-base border border-border-custom rounded-lg p-2.5 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/45"
              />
              <span className="text-[10px] text-text-muted">Separate with commas</span>
            </div>

            {/* Live stats display */}
            <div className="border-t border-border-custom pt-4 space-y-2 text-xs text-text-muted">
              <div className="flex justify-between">
                <span>Words:</span>
                <span className="font-semibold text-text-primary">{wordCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Characters:</span>
                <span className="font-semibold text-text-primary">{charCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Reading Time:</span>
                <span className="font-semibold text-text-primary">{readingTime} min</span>
              </div>
              <div className="flex justify-between">
                <span>Current Status:</span>
                <span className={`font-bold capitalize ${status === 'published' ? 'text-accent-green' : 'text-accent-gold'}`}>{status}</span>
              </div>
            </div>

          </div>
        </aside>

      </main>

      <Footer />
    </div>
  );
}

export default function WritingStudio() {
  return (
    <Suspense fallback={
      <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
        <Header />
        <div className="flex-grow flex items-center justify-center font-manrope text-sm text-text-muted">
          <RefreshCw className="w-5 h-5 animate-spin mr-2 text-accent-gold" />
          <span>Opening writing desk...</span>
        </div>
        <Footer />
      </div>
    }>
      <WritingStudioContent />
    </Suspense>
  );
}
