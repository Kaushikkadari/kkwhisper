import { supabase } from '../supabase';
import { Profile, Post, Comment, Reaction, Follow, Bookmark, ReadingList, Notification, NewsletterSubscriber, Report } from './types';

// Helper to get client instance
const client = () => {
  if (!supabase) throw new Error('Supabase client is not initialized. Check your environment variables.');
  return supabase;
};

export const supabaseService = {
  // --- Auth ---
  getCurrentUser: async (): Promise<{ id: string; email: string; user_metadata: any } | null> => {
    const { data: { user }, error } = await client().auth.getUser();
    if (error || !user) return null;
    return {
      id: user.id,
      email: user.email || '',
      user_metadata: user.user_metadata || {}
    };
  },

  signIn: async (email: string, password?: string): Promise<any> => {
    if (password) {
      const { data, error } = await client().auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      return data.user;
    }
    // Magic link auth
    const { data, error } = await client().auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined
      }
    });
    if (error) throw error;
    return data;
  },

  signUp: async (email: string, username: string, fullName: string, password?: string): Promise<any> => {
    const { data, error } = await client().auth.signUp({
      email,
      password: password || Math.random().toString(36),
      options: {
        data: {
          username: username.toLowerCase(),
          full_name: fullName
        },
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin + '/auth/callback' : undefined
      }
    });
    if (error) throw error;
    return data;
  },

  signOut: async (): Promise<void> => {
    const { error } = await client().auth.signOut();
    if (error) throw error;
  },

  // --- Profiles ---
  getProfile: async (id: string): Promise<Profile | null> => {
    const { data, error } = await client()
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    if (error) return null;
    return data as Profile;
  },

  getProfileByUsername: async (username: string): Promise<Profile | null> => {
    const { data, error } = await client()
      .from('profiles')
      .select('*')
      .eq('username', username.toLowerCase())
      .single();
    if (error) return null;
    return data as Profile;
  },

  updateProfile: async (id: string, updates: Partial<Profile>): Promise<Profile> => {
    const { data, error } = await client()
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Profile;
  },

  // --- Posts ---
  getPosts: async (filters?: {
    status?: 'draft' | 'published';
    category?: string;
    tag?: string;
    authorId?: string;
    search?: string;
  }): Promise<Post[]> => {
    let query = client()
      .from('posts')
      .select('*, author:profiles(*)');

    if (filters) {
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.category && filters.category !== 'All') {
        query = query.eq('category', filters.category);
      }
      if (filters.tag) {
        query = query.contains('tags', [filters.tag]);
      }
      if (filters.authorId) {
        query = query.eq('author_id', filters.authorId);
      }
      if (filters.search) {
        const term = `%${filters.search.toLowerCase()}%`;
        query = query.or(`title.ilike.${term},excerpt.ilike.${term},content.ilike.${term}`);
      }
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data as Post[];
  },

  getPostBySlug: async (slug: string): Promise<Post | null> => {
    const { data, error } = await client()
      .from('posts')
      .select('*, author:profiles(*)')
      .eq('slug', slug)
      .single();
    if (error) return null;
    return data as Post;
  },

  createPost: async (postData: Omit<Post, 'id' | 'views_count' | 'reads_count' | 'likes_count' | 'created_at' | 'updated_at'>): Promise<Post> => {
    const { data, error } = await client()
      .from('posts')
      .insert(postData)
      .select()
      .single();
    if (error) throw error;
    return data as Post;
  },

  updatePost: async (id: string, updates: Partial<Post>): Promise<Post> => {
    const { data, error } = await client()
      .from('posts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Post;
  },

  deletePost: async (id: string): Promise<void> => {
    const { error } = await client()
      .from('posts')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  incrementPostViews: async (id: string): Promise<void> => {
    // Calls postgres RPC function increment_views defined in schema.sql
    await client().rpc('increment_views', { post_id: id });
  },

  incrementPostReads: async (id: string): Promise<void> => {
    await client().rpc('increment_reads', { post_id: id });
  },

  // --- Comments ---
  getComments: async (postId: string): Promise<Comment[]> => {
    const { data, error } = await client()
      .from('comments')
      .select('*, user:profiles(*)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;

    const allComments = data as Comment[];
    const roots = allComments.filter(c => c.parent_id === null);
    const replies = allComments.filter(c => c.parent_id !== null);

    roots.forEach(root => {
      root.replies = replies.filter(r => r.parent_id === root.id);
    });

    return roots.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  createComment: async (commentData: Omit<Comment, 'id' | 'created_at' | 'updated_at'>): Promise<Comment> => {
    const { data, error } = await client()
      .from('comments')
      .insert(commentData)
      .select('*, user:profiles(*)')
      .single();
    if (error) throw error;
    return data as Comment;
  },

  deleteComment: async (id: string): Promise<void> => {
    const { error } = await client()
      .from('comments')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // --- Reactions ---
  getReactionCounts: async (postId: string): Promise<Record<string, number>> => {
    const { data, error } = await client()
      .from('reactions')
      .select('type');
    
    if (error) throw error;

    const counts: Record<string, number> = {
      loved: 0,
      peaceful: 0,
      inspired: 0,
      comforted: 0,
      emotional: 0,
      thoughtful: 0
    };

    data.forEach(r => {
      if (counts[r.type] !== undefined) {
        counts[r.type]++;
      }
    });

    return counts;
  },

  getUserReaction: async (postId: string, userId: string): Promise<Reaction | null> => {
    const { data, error } = await client()
      .from('reactions')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return null;
    return data as Reaction | null;
  },

  toggleReaction: async (postId: string, userId: string, type: Reaction['type']): Promise<Reaction | null> => {
    const db = client();
    
    // Check if exists
    const { data: existing } = await db
      .from('reactions')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .maybeSingle();

    if (existing) {
      if (existing.type === type) {
        // Delete
        await db.from('reactions').delete().eq('id', existing.id);
        return null;
      } else {
        // Update
        const { data, error } = await db
          .from('reactions')
          .update({ type })
          .eq('id', existing.id)
          .select()
          .single();
        if (error) throw error;
        return data as Reaction;
      }
    } else {
      // Insert
      const { data, error } = await db
        .from('reactions')
        .insert({ post_id: postId, user_id: userId, type })
        .select()
        .single();
      if (error) throw error;
      return data as Reaction;
    }
  },

  // --- Bookmarks ---
  getBookmarks: async (userId: string): Promise<Bookmark[]> => {
    const { data, error } = await client()
      .from('bookmarks')
      .select('*, post:posts(*, author:profiles(*))')
      .eq('user_id', userId);
    if (error) throw error;
    return data as Bookmark[];
  },

  isBookmarked: async (postId: string, userId: string): Promise<boolean> => {
    const { data, error } = await client()
      .from('bookmarks')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) return false;
    return true;
  },

  toggleBookmark: async (postId: string, userId: string): Promise<boolean> => {
    const db = client();
    const { data: existing } = await db
      .from('bookmarks')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .maybeSingle();

    if (existing) {
      await db.from('bookmarks').delete().eq('id', existing.id);
      return false;
    } else {
      await db.from('bookmarks').insert({ post_id: postId, user_id: userId });
      return true;
    }
  },

  // --- Follows ---
  getFollowStatus: async (followerId: string, followingId: string): Promise<boolean> => {
    const { data, error } = await client()
      .from('follows')
      .select('*')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .maybeSingle();
    if (error || !data) return false;
    return true;
  },

  toggleFollow: async (followerId: string, followingId: string): Promise<boolean> => {
    const db = client();
    const { data: existing } = await db
      .from('follows')
      .select('*')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .maybeSingle();

    if (existing) {
      await db
        .from('follows')
        .delete()
        .eq('follower_id', followerId)
        .eq('following_id', followingId);
      return false;
    } else {
      await db
        .from('follows')
        .insert({ follower_id: followerId, following_id: followingId });
      return true;
    }
  },

  // --- Reading Lists ---
  getReadingLists: async (userId: string): Promise<ReadingList[]> => {
    const { data, error } = await client()
      .from('reading_lists')
      .select('*')
      .eq('user_id', userId);
    if (error) throw error;
    
    // Fetch items details for each list
    const lists = data as ReadingList[];
    for (const list of lists) {
      const { data: items } = await client()
        .from('reading_list_items')
        .select('post_id')
        .eq('reading_list_id', list.id);
      list.items = items ? items.map(it => it.post_id) : [];
    }
    return lists;
  },

  createReadingList: async (userId: string, name: string, description: string, isPublic: boolean): Promise<ReadingList> => {
    const { data, error } = await client()
      .from('reading_lists')
      .insert({ user_id: userId, name, description, is_public: isPublic })
      .select()
      .single();
    if (error) throw error;
    return { ...data, items: [] } as ReadingList;
  },

  addToList: async (listId: string, postId: string): Promise<void> => {
    await client()
      .from('reading_list_items')
      .insert({ reading_list_id: listId, post_id: postId });
  },

  removeFromList: async (listId: string, postId: string): Promise<void> => {
    await client()
      .from('reading_list_items')
      .delete()
      .eq('reading_list_id', listId)
      .eq('post_id', postId);
  },

  // --- Reading History ---
  addToHistory: async (userId: string, postId: string): Promise<void> => {
    await client()
      .from('reading_history')
      .upsert({ user_id: userId, post_id: postId, last_read_at: new Date().toISOString() });
  },

  getHistory: async (userId: string): Promise<Post[]> => {
    const { data, error } = await client()
      .from('reading_history')
      .select('*, post:posts(*, author:profiles(*))')
      .eq('user_id', userId)
      .order('last_read_at', { ascending: false });
    if (error) throw error;
    return (data as any[]).map(d => d.post).filter(Boolean) as Post[];
  },

  // --- Notifications ---
  getNotifications: async (userId: string): Promise<Notification[]> => {
    const { data, error } = await client()
      .from('notifications')
      .select('*, sender:profiles(*), post:posts(*)')
      .eq('receiver_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Notification[];
  },

  markNotificationsAsRead: async (userId: string): Promise<void> => {
    await client()
      .from('notifications')
      .update({ is_read: true })
      .eq('receiver_id', userId);
  },

  createNotification: async (notificationData: Omit<Notification, 'id' | 'is_read' | 'created_at'>): Promise<Notification> => {
    const { data, error } = await client()
      .from('notifications')
      .insert(notificationData)
      .select()
      .single();
    if (error) throw error;
    return data as Notification;
  },

  // --- Newsletter ---
  subscribeNewsletter: async (email: string): Promise<void> => {
    await client()
      .from('newsletter_subscribers')
      .upsert({ email: email.toLowerCase(), status: 'subscribed' });
  },

  getSubscribers: async (): Promise<NewsletterSubscriber[]> => {
    const { data, error } = await client()
      .from('newsletter_subscribers')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as NewsletterSubscriber[];
  },

  // --- Reports ---
  createReport: async (reporterId: string, postId: string | null, commentId: string | null, reason: string): Promise<Report> => {
    const { data, error } = await client()
      .from('reports')
      .insert({ reporter_id: reporterId, post_id: postId, comment_id: commentId, reason })
      .select()
      .single();
    if (error) throw error;
    return data as Report;
  },

  getReports: async (): Promise<Report[]> => {
    const { data, error } = await client()
      .from('reports')
      .select('*, reporter:profiles(*), post:posts(*), comment:comments(*)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Report[];
  },

  updateReportStatus: async (reportId: string, status: Report['status']): Promise<void> => {
    await client()
      .from('reports')
      .update({ status })
      .eq('id', reportId);
  },

  getAllComments: async (): Promise<Comment[]> => {
    const { data, error } = await client()
      .from('comments')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Comment[];
  },

  getAllReactions: async (): Promise<Reaction[]> => {
    const { data, error } = await client()
      .from('reactions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Reaction[];
  },

  getAllFollows: async (): Promise<Follow[]> => {
    const { data, error } = await client()
      .from('follows')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Follow[];
  },

  getAllProfiles: async (): Promise<Profile[]> => {
    const { data, error } = await client()
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Profile[];
  },

  getAllBookmarks: async (): Promise<Bookmark[]> => {
    const { data, error } = await client()
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Bookmark[];
  },

  signInWithGoogle: async (): Promise<any> => {
    const redirectTo = typeof window !== 'undefined' ? window.location.origin + '/auth/callback' : undefined;
    const { data, error } = await client().auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          prompt: 'select_account'
        }
      }
    });
    if (error) throw error;
    return data;
  },

  resendVerificationEmail: async (email: string): Promise<void> => {
    const { error } = await client().auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin + '/auth/callback' : undefined
      }
    });
    if (error) throw error;
  },

  resetPasswordForEmail: async (email: string): Promise<void> => {
    const { error } = await client().auth.resetPasswordForEmail(email, {
      redirectTo: typeof window !== 'undefined' ? window.location.origin + '/auth/reset-password' : undefined
    });
    if (error) throw error;
  },

  updatePassword: async (password: string): Promise<void> => {
    const { error } = await client().auth.updateUser({ password });
    if (error) throw error;
  },

  createProfile: async (profileData: Partial<Profile> & { id: string; username: string }): Promise<Profile> => {
    const { data, error } = await client()
      .from('profiles')
      .insert(profileData)
      .select()
      .single();
    if (error) throw error;
    return data as Profile;
  },

  checkEmailExists: async (email: string): Promise<boolean> => {
    const { data, error } = await client()
      .from('profiles')
      .select('id')
      .eq('email', email.toLowerCase());
    if (error) return false;
    return (data || []).length > 0;
  },

  deleteUser: async (userId: string): Promise<void> => {
    const { error } = await client().rpc('delete_user_by_admin', { target_user_id: userId });
    if (error) {
      console.warn('RPC delete_user_by_admin failed, executing profiles cascade fallback:', error);
      const { error: profileError } = await client()
        .from('profiles')
        .delete()
        .eq('id', userId);
      if (profileError) throw profileError;
    }
  }
};
