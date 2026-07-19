'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Header from '../../../components/navigation/Header';
import Footer from '../../../components/navigation/Footer';
import PostCard from '../../../components/blog/PostCard';
import { useAuth } from '../../../context/AuthContext';
import { dataService, Profile, Post, Bookmark, ReadingList } from '../../../lib/data-service';
import { CardSkeleton } from '../../../components/shared/Skeletons';
import { 
  User, Link2, Calendar, Heart, Users, BookOpen, 
  Bookmark as BookmarkIcon, History, FolderHeart, Plus, Lock, Globe 
} from 'lucide-react';

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user, profile: currentUserProfile, refreshProfile } = useAuth();
  const username = params.username as string;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [publishedPosts, setPublishedPosts] = useState<Post[]>([]);
  const [drafts, setDrafts] = useState<Post[]>([]);
  const [savedPosts, setSavedPosts] = useState<Bookmark[]>([]);
  const [readingLists, setReadingLists] = useState<ReadingList[]>([]);
  const [historyPosts, setHistoryPosts] = useState<Post[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState<'published' | 'drafts' | 'saved' | 'lists' | 'history'>('published');
  
  // List creation states
  const [showCreateList, setShowCreateList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');
  const [newListPublic, setNewListPublic] = useState(true);

  const isOwner = user && profile && user.id === profile.id;

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const prof = await dataService.getProfileByUsername(username);
      if (!prof) {
        setProfile(null);
        setLoading(false);
        return;
      }
      setProfile(prof);

      // Load published posts
      const pubList = await dataService.getPosts({ authorId: prof.id, status: 'published' });
      setPublishedPosts(pubList);

      // Check follow status
      if (user && user.id !== prof.id) {
        const following = await dataService.getFollowStatus(user.id, prof.id);
        setIsFollowing(following);
      }

      // Load private owner-only data
      if (user && user.id === prof.id) {
        const draftList = await dataService.getPosts({ authorId: prof.id, status: 'draft' });
        setDrafts(draftList);

        const bookmarks = await dataService.getBookmarks(user.id);
        setSavedPosts(bookmarks);

        const lists = await dataService.getReadingLists(user.id);
        setReadingLists(lists);

        const hist = await dataService.getHistory(user.id);
        setHistoryPosts(hist);
      }
    } catch (err) {
      console.error('Error fetching profile assets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username) {
      loadProfileData();
    }
  }, [username, user]);

  const handleFollowToggle = async () => {
    if (!user) {
      alert('Please sign in to follow writers.');
      return;
    }
    if (!profile) return;
    try {
      const status = await dataService.toggleFollow(user.id, profile.id);
      setIsFollowing(status);
      
      // Instantly update follower state count locally
      setProfile(prev => prev ? {
        ...prev,
        followers_count: prev.followers_count + (status ? 1 : -1)
      } : null);
      
      refreshProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateReadingList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newListName.trim()) return;
    try {
      await dataService.createReadingList(user.id, newListName, newListDesc, newListPublic);
      setNewListName('');
      setNewListDesc('');
      setNewListPublic(true);
      setShowCreateList(false);
      
      // Reload list
      const lists = await dataService.getReadingLists(user.id);
      setReadingLists(lists);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
        <Header />
        <div className="flex-grow flex items-center justify-center font-manrope text-sm text-text-muted">
          <div className="w-5 h-5 border-2 border-accent-gold border-t-transparent rounded-full animate-spin mr-2" />
          <span>Entering library user card...</span>
        </div>
        <Footer />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
        <Header />
        <div className="flex-grow max-w-6xl w-full mx-auto px-4 py-20 text-center space-y-4 font-manrope">
          <User className="w-12 h-12 text-text-muted/30 mx-auto" />
          <h2 className="font-playfair text-2xl font-bold">Writer not found</h2>
          <p className="text-text-muted text-sm">The library username "{username}" does not exist.</p>
          <Link href="/" className="inline-block px-5 py-2 bg-text-primary text-bg-base hover:bg-accent-gold rounded-full text-xs font-semibold">
            Return to Entrance
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary transition-all duration-300">
      <Header />

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-12 space-y-12">
        
        {/* Profile Card Header */}
        <section className="bg-bg-card border border-border-custom rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-8 shadow-sm">
          {/* Avatar initial circle */}
          <div className="w-24 h-24 rounded-full bg-accent-gold/10 text-accent-gold border border-accent-gold/20 flex items-center justify-center font-playfair font-bold text-4xl shadow-sm flex-shrink-0">
            {profile.full_name?.charAt(0) || profile.username.charAt(0).toUpperCase()}
          </div>

          <div className="space-y-4 flex-grow text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h1 className="font-playfair text-3xl font-bold text-text-primary">{profile.full_name || profile.username}</h1>
                <p className="font-manrope text-xs text-text-muted tracking-wider">@{profile.username}</p>
              </div>

              {/* Follow Button */}
              {user && !isOwner && (
                <button
                  onClick={handleFollowToggle}
                  className={`px-6 py-2 rounded-full font-manrope text-xs font-semibold transition-all cursor-pointer ${
                    isFollowing
                      ? 'bg-accent-gold/15 border border-accent-gold text-accent-gold hover:bg-accent-gold/25'
                      : 'bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow Writer'}
                </button>
              )}
            </div>

            {/* Bio text */}
            <p className="font-manrope text-sm text-text-muted leading-relaxed max-w-2xl mx-auto md:mx-0">
              {profile.bio || 'This reader prefers to let their bookmarks do the talking.'}
            </p>

            {/* Social details & stats */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 font-manrope text-xs text-text-muted pt-2">
              {profile.website_url && (
                <a 
                  href={profile.website_url} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center gap-1 hover:text-accent-gold transition-colors"
                >
                  <Link2 className="w-4 h-4" />
                  <span>{profile.website_url.replace(/^https?:\/\//, '')}</span>
                </a>
              )}
              
              <div className="flex items-center gap-1.5 text-text-primary font-semibold">
                <Users className="w-4 h-4 text-text-muted" />
                <span>{profile.followers_count} <span className="font-normal text-text-muted">followers</span></span>
                <span className="w-1 h-1 bg-border-custom rounded-full mx-1.5" />
                <span>{profile.following_count} <span className="font-normal text-text-muted">following</span></span>
              </div>

              <div className="flex items-center gap-1.5 text-accent-gold font-semibold">
                <Heart className="w-4 h-4 text-accent-gold/70 fill-accent-gold/5" />
                <span>{profile.total_likes_received} <span className="font-normal text-text-muted">likes received</span></span>
              </div>
            </div>
          </div>
        </section>

        {/* Profiles Subdirectories */}
        <section className="space-y-6">
          {/* Tab selectors */}
          <div className="flex items-center gap-6 border-b border-border-custom pb-2 overflow-x-auto scrollbar-none font-manrope text-sm font-semibold">
            
            <button
              onClick={() => setActiveTab('published')}
              className={`pb-2 relative whitespace-nowrap cursor-pointer ${
                activeTab === 'published' ? 'text-accent-gold font-bold' : 'text-text-muted'
              }`}
            >
              Published Works ({publishedPosts.length})
              {activeTab === 'published' && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />
              )}
            </button>

            {isOwner && (
              <>
                <button
                  onClick={() => setActiveTab('drafts')}
                  className={`pb-2 relative whitespace-nowrap cursor-pointer ${
                    activeTab === 'drafts' ? 'text-accent-gold font-bold' : 'text-text-muted'
                  }`}
                >
                  Drafts ({drafts.length})
                  {activeTab === 'drafts' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('saved')}
                  className={`pb-2 relative whitespace-nowrap cursor-pointer ${
                    activeTab === 'saved' ? 'text-accent-gold font-bold' : 'text-text-muted'
                  }`}
                >
                  Bookmarks ({savedPosts.length})
                  {activeTab === 'saved' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('lists')}
                  className={`pb-2 relative whitespace-nowrap cursor-pointer ${
                    activeTab === 'lists' ? 'text-accent-gold font-bold' : 'text-text-muted'
                  }`}
                >
                  Reading Lists ({readingLists.length})
                  {activeTab === 'lists' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('history')}
                  className={`pb-2 relative whitespace-nowrap cursor-pointer ${
                    activeTab === 'history' ? 'text-accent-gold font-bold' : 'text-text-muted'
                  }`}
                >
                  Reading History ({historyPosts.length})
                  {activeTab === 'history' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-gold" />
                  )}
                </button>
              </>
            )}
          </div>

          {/* Directory Content panels */}
          <div className="space-y-6">
            
            {/* 1. Published posts tab */}
            {activeTab === 'published' && (
              publishedPosts.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border-custom rounded-xl font-manrope text-sm text-text-muted">
                  No texts published by this writer yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 fade-in">
                  {publishedPosts.map(post => (
                    <PostCard key={post.id} post={{ ...post, author: profile }} />
                  ))}
                </div>
              )
            )}

            {/* 2. Owner-only Drafts tab */}
            {isOwner && activeTab === 'drafts' && (
              drafts.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border-custom rounded-xl font-manrope text-sm text-text-muted space-y-2">
                  <p>Your drafts shelf is empty.</p>
                  <Link href="/dashboard/write" className="text-accent-gold hover:underline text-xs font-semibold">Write a draft</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 fade-in">
                  {drafts.map(post => (
                    <PostCard key={post.id} post={{ ...post, author: profile }} />
                  ))}
                </div>
              )
            )}

            {/* 3. Owner-only Saved Bookmarks tab */}
            {isOwner && activeTab === 'saved' && (
              savedPosts.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border-custom rounded-xl font-manrope text-sm text-text-muted">
                  You haven't bookmarked any writings yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 fade-in">
                  {savedPosts.map(b => b.post && (
                    <PostCard key={b.id} post={b.post} />
                  ))}
                </div>
              )
            )}

            {/* 4. Owner-only Reading history tab */}
            {isOwner && activeTab === 'history' && (
              historyPosts.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border-custom rounded-xl font-manrope text-sm text-text-muted">
                  Your reading history is blank. Start reading to fill it.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 fade-in">
                  {historyPosts.map(post => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )
            )}

            {/* 5. Owner-only Reading Lists tab */}
            {isOwner && activeTab === 'lists' && (
              <div className="space-y-6 fade-in">
                <div className="flex justify-between items-center">
                  <h3 className="font-playfair text-lg font-bold text-text-primary">Custom Playlists</h3>
                  
                  {!showCreateList && (
                    <button
                      onClick={() => setShowCreateList(true)}
                      className="px-4 py-1.5 border border-border-custom bg-bg-card hover:border-accent-gold text-text-muted hover:text-accent-gold rounded-full font-manrope text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create List</span>
                    </button>
                  )}
                </div>

                {/* Create List form */}
                {showCreateList && (
                  <form onSubmit={handleCreateReadingList} className="bg-bg-card border border-border-custom rounded-xl p-5 space-y-4 max-w-md font-manrope text-xs">
                    <h4 className="font-playfair text-sm font-bold text-text-primary">New Playlist</h4>
                    
                    <div className="space-y-1">
                      <label className="font-semibold text-text-muted">Playlist Name</label>
                      <input
                        type="text"
                        placeholder="Midnight Musings"
                        value={newListName}
                        onChange={(e) => setNewListName(e.target.value)}
                        required
                        className="w-full bg-bg-base border border-border-custom rounded p-2 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/40"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-text-muted">Brief Description</label>
                      <input
                        type="text"
                        placeholder="A list of texts that make me think..."
                        value={newListDesc}
                        onChange={(e) => setNewListDesc(e.target.value)}
                        className="w-full bg-bg-base border border-border-custom rounded p-2 text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/40"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="newListPub"
                        checked={newListPublic}
                        onChange={(e) => setNewListPublic(e.target.checked)}
                        className="rounded border-border-custom text-accent-gold focus:ring-0"
                      />
                      <label htmlFor="newListPub" className="font-semibold text-text-muted flex items-center gap-1 cursor-pointer">
                        {newListPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Make this playlist public</span>
                      </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setShowCreateList(false)}
                        className="px-4 py-1.5 border border-border-custom rounded-full text-text-muted hover:text-text-primary cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base rounded-full font-bold transition-all cursor-pointer"
                      >
                        Create Playlist
                      </button>
                    </div>
                  </form>
                )}

                {readingLists.length === 0 ? (
                  <p className="text-text-muted italic text-center py-6 text-xs">No lists created. Organize your favorite texts into playlists.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {readingLists.map((list) => (
                      <div key={list.id} className="bg-bg-card border border-border-custom rounded-xl p-5 space-y-3 flex flex-col justify-between hover:border-accent-gold/30 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[10px] text-text-muted uppercase tracking-wider font-semibold">
                            {list.is_public ? (
                              <span className="flex items-center gap-0.5 text-accent-green"><Globe className="w-3 h-3" /> Public</span>
                            ) : (
                              <span className="flex items-center gap-0.5 text-accent-gold"><Lock className="w-3 h-3" /> Private</span>
                            )}
                            <span>&middot;</span>
                            <span>{list.items?.length || 0} texts</span>
                          </div>
                          
                          <h4 className="font-playfair text-base font-bold text-text-primary">{list.name}</h4>
                          {list.description && <p className="text-xs text-text-muted line-clamp-1">{list.description}</p>}
                        </div>

                        <span className="text-[10px] text-text-muted">
                          Created: {new Date(list.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
