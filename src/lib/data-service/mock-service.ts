import { Profile, Post, Comment, Reaction, Follow, Bookmark, ReadingList, Notification, NewsletterSubscriber, Report } from './types';

// Helper to simulate delay
const delay = (ms: number = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// Seed data
const SEED_PROFILES: Profile[] = [
  {
    id: 'user-lib-admin',
    username: 'admin',
    email: 'kaushik@whisper.com',
    provider: 'email',
    full_name: 'Administrator',
    avatar_url: null,
    bio: 'Administrator of the Whispers sanctuary.',
    website_url: 'https://whisper.com',
    social_links: {},
    role: 'admin',
    followers_count: 0,
    following_count: 0,
    total_likes_received: 0,
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_POSTS: Post[] = [
  {
    id: 'post-1',
    author_id: 'user-lib-admin',
    title: 'Echoes of a Silent Hour',
    slug: 'echoes-of-a-silent-hour',
    content: `When the world slows to a whisper
And the traffic outside is a memory,
The clock on the wall gains a voice,
Measuring out our breathing.

We sit in the pools of yellow light,
Like islands in a dark sea,
Wondering what happened to the words
We meant to speak when it was early.

In this sanctuary of midnight,
Nothing needs to be explained.
The ink flows like shadows,
Leaving traces of what remained.

Quietly, the papers rest.
Quietly, the heart understands.
The greatest poems are the ones
We hold behind our closed hands.`,
    excerpt: 'A midnight reflection on solitude, the voices of the night, and the words we hold behind our closed hands.',
    cover_image: null,
    status: 'published',
    category: 'Poems',
    tags: ['Nature', 'Solitude', 'Midnight'],
    word_count: 110,
    character_count: 680,
    reading_time: 1,
    views_count: 432,
    reads_count: 320,
    likes_count: 78,
    published_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'post-2',
    author_id: 'user-lib-admin',
    title: 'The Art of Slow Reading',
    slug: 'the-art-of-slow-reading',
    content: `In an era of hyper-acceleration, our relationship with text has decayed into scanning. We scroll, we skim, we search for key terms, hoping to extract maximum information in minimum time. But information is not intimacy.

To read slowly is to commit an act of quiet rebellion. It is to step inside a writer's clock, matching your breath to their sentences.

### The Midnight Library of the Mind

When you open a book in a quiet room, you are not just consuming words. You are creating a space where two consciousnesses meet. To hurry through that meeting is to treat a friend like a transaction. 

> "We shape our words to contain our silence. If we read too fast, we miss the silence altogether."

Here are three practices for returning to slow reading:
1. **Read without a screen**: Let the physical weight of paper anchor your attention.
2. **Accept the drift**: If a sentence triggers a memory, close the book and visit the memory. Do not rush back.
3. **Read aloud**: Let your tongue taste the rhythm. Writing is music written down.

Slow down. Let the words dissolve into you like ink in water. There is no destination here, only the sanctuary of the page.`,
    excerpt: 'An invitation to step away from screen-skimming and enter an act of quiet rebellion through deep, slow reading.',
    cover_image: null,
    status: 'published',
    category: 'Reflections',
    tags: ['Philosophy', 'Books', 'Mindfulness'],
    word_count: 240,
    character_count: 1450,
    reading_time: 2,
    views_count: 298,
    reads_count: 180,
    likes_count: 45,
    published_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_COMMENTS: Comment[] = [];

// Helper to initialize local storage
const initStorage = () => {
  if (typeof window === 'undefined') return;

  // Reset storage version to match clean platform state
  if (!localStorage.getItem('lib_storage_version_v9')) {
    localStorage.removeItem('lib_profiles');
    localStorage.removeItem('lib_posts');
    localStorage.removeItem('lib_comments');
    localStorage.removeItem('lib_reactions');
    localStorage.removeItem('lib_follows');
    localStorage.removeItem('lib_bookmarks');
    localStorage.removeItem('lib_reading_lists');
    localStorage.removeItem('lib_notifications');
    localStorage.removeItem('lib_subscribers');
    localStorage.removeItem('lib_reports');
    localStorage.removeItem('lib_session');
    localStorage.setItem('lib_storage_version_v9', 'true');
  }

  if (!localStorage.getItem('lib_profiles')) {
    localStorage.setItem('lib_profiles', JSON.stringify(SEED_PROFILES));
  }
  if (!localStorage.getItem('lib_posts')) {
    localStorage.setItem('lib_posts', JSON.stringify(SEED_POSTS));
  }
  if (!localStorage.getItem('lib_comments')) {
    localStorage.setItem('lib_comments', JSON.stringify(SEED_COMMENTS));
  }
  if (!localStorage.getItem('lib_reactions')) {
    localStorage.setItem('lib_reactions', JSON.stringify([]));
  }
  if (!localStorage.getItem('lib_follows')) {
    localStorage.setItem('lib_follows', JSON.stringify([]));
  }
  if (!localStorage.getItem('lib_bookmarks')) {
    localStorage.setItem('lib_bookmarks', JSON.stringify([]));
  }
  if (!localStorage.getItem('lib_reading_lists')) {
    localStorage.setItem('lib_reading_lists', JSON.stringify([]));
  }
  if (!localStorage.getItem('lib_notifications')) {
    localStorage.setItem('lib_notifications', JSON.stringify([]));
  }
  if (!localStorage.getItem('lib_subscribers')) {
    localStorage.setItem('lib_subscribers', JSON.stringify([]));
  }
  if (!localStorage.getItem('lib_reports')) {
    localStorage.setItem('lib_reports', JSON.stringify([]));
  }
};

// Local storage helpers
const getItems = <T>(key: string): T[] => {
  if (typeof window === 'undefined') return [];
  initStorage();
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
};

const setItems = <T>(key: string, data: T[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
};

export const mockService = {
  // --- Auth Simulation ---
  getCurrentUser: async (): Promise<{ id: string; email: string; user_metadata: any } | null> => {
    await delay();
    if (typeof window === 'undefined') return null;
    const session = localStorage.getItem('lib_session');
    return session ? JSON.parse(session) : null;
  },

  signIn: async (email: string, password?: string): Promise<any> => {
    await delay(500);
    const profiles = getItems<Profile>('lib_profiles');
    const cleanEmail = email.trim().toLowerCase();
    
    // Check admin credentials strictly
    if (cleanEmail === 'kaushik@whisper.com') {
      if (password !== 'whisper@123') {
        throw new Error('Incorrect password.');
      }
      
      let adminProfile = profiles.find(p => p.id === 'user-lib-admin');
      if (!adminProfile) {
        adminProfile = {
          id: 'user-lib-admin',
          username: 'admin',
          email: 'kaushik@whisper.com',
          provider: 'email',
          full_name: 'Administrator',
          avatar_url: null,
          bio: 'Administrator of the Whispers sanctuary.',
          website_url: 'https://whisper.com',
          social_links: {},
          role: 'admin',
          followers_count: 0,
          following_count: 0,
          total_likes_received: 0,
          created_at: new Date().toISOString()
        };
        profiles.push(adminProfile);
        setItems('lib_profiles', profiles);
      }
      
      const userSession = {
        id: adminProfile.id,
        email: cleanEmail,
        user_metadata: {
          username: adminProfile.username,
          full_name: adminProfile.full_name
        }
      };
      localStorage.setItem('lib_session', JSON.stringify(userSession));
      return userSession;
    }

    // Default signin for non-admin accounts - find by registered email
    const profile = profiles.find(p => p.email?.toLowerCase() === cleanEmail);
    
    if (!profile) {
      throw new Error('No account found with these credentials. Please create a profile first.');
    }
    
    const userSession = {
      id: profile.id,
      email: profile.email || cleanEmail,
      user_metadata: {
        username: profile.username,
        full_name: profile.full_name
      }
    };
    localStorage.setItem('lib_session', JSON.stringify(userSession));
    return userSession;
  },

  signUp: async (email: string, username: string, fullName: string, password?: string): Promise<any> => {
    await delay(500);
    const profiles = getItems<Profile>('lib_profiles');
    
    if (profiles.some(p => p.username === username)) {
      throw new Error('Username is already taken');
    }
    
    const id = 'user-' + Math.random().toString(36).substr(2, 9);
    const newProfile: Profile = {
      id,
      username: username.toLowerCase(),
      email,
      provider: 'email',
      full_name: fullName,
      avatar_url: null,
      bio: 'A seeker of words and quiet libraries.',
      website_url: null,
      social_links: {},
      role: 'writer',
      followers_count: 0,
      following_count: 0,
      total_likes_received: 0,
      created_at: new Date().toISOString()
    };
    
    profiles.push(newProfile);
    setItems('lib_profiles', profiles);

    const userSession = {
      id,
      email,
      user_metadata: {
        username: newProfile.username,
        full_name: newProfile.full_name
      }
    };
    localStorage.setItem('lib_session', JSON.stringify(userSession));
    return userSession;
  },

  signInWithGoogle: async (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') return resolve(null);
      
      const width = 500;
      const height = 600;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const popup = window.open(
        '/auth/mock-google',
        'GoogleSignInMock',
        `width=${width},height=${height},top=${top},left=${left},scrollbars=no,resizable=no`
      );
      
      if (!popup) {
        reject(new Error('Popup blocked. Please allow popups for this site.'));
        return;
      }
      
      const handleMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        if (event.data?.type === 'MOCK_GOOGLE_SUCCESS') {
          window.removeEventListener('message', handleMessage);
          resolve(event.data.user);
        } else if (event.data?.type === 'MOCK_GOOGLE_CANCEL') {
          window.removeEventListener('message', handleMessage);
          reject(new Error('Google authentication was canceled by user.'));
        }
      };
      
      window.addEventListener('message', handleMessage);
      
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', handleMessage);
          reject(new Error('Google authentication was canceled by user.'));
        }
      }, 500);
    });
  },

  resendVerificationEmail: async (email: string): Promise<void> => {
    await delay(300);
  },

  resetPasswordForEmail: async (email: string): Promise<void> => {
    await delay(300);
  },

  updatePassword: async (password: string): Promise<void> => {
    await delay(300);
  },

  createProfile: async (profileData: Partial<Profile> & { id: string; username: string }): Promise<Profile> => {
    await delay(200);
    const profiles = getItems<Profile>('lib_profiles');
    const newProfile: Profile = {
      email: null,
      provider: 'email',
      full_name: null,
      avatar_url: null,
      bio: null,
      website_url: null,
      social_links: {},
      role: 'writer',
      followers_count: 0,
      following_count: 0,
      total_likes_received: 0,
      created_at: new Date().toISOString(),
      ...profileData
    };
    profiles.push(newProfile);
    setItems('lib_profiles', profiles);
    return newProfile;
  },

  checkEmailExists: async (email: string): Promise<boolean> => {
    await delay(100);
    const profiles = getItems<Profile>('lib_profiles');
    return profiles.some(p => p.email?.toLowerCase() === email.toLowerCase());
  },

  deleteUser: async (userId: string): Promise<void> => {
    await delay(300);
    
    // 1. Delete profiles
    const profiles = getItems<Profile>('lib_profiles');
    setItems('lib_profiles', profiles.filter(p => p.id !== userId));
    
    // 2. Delete posts
    const posts = getItems<Post>('lib_posts');
    setItems('lib_posts', posts.filter(p => p.author_id !== userId));
    
    // 3. Delete comments
    const comments = getItems<Comment>('lib_comments');
    setItems('lib_comments', comments.filter(c => c.user_id !== userId));
    
    // 4. Delete reactions
    const reactions = getItems<Reaction>('lib_reactions');
    setItems('lib_reactions', reactions.filter(r => r.user_id !== userId));
    
    // 5. Delete follows
    const follows = getItems<Follow>('lib_follows');
    setItems('lib_follows', follows.filter(f => f.follower_id !== userId && f.following_id !== userId));
    
    // 6. Delete bookmarks
    const bookmarks = getItems<Bookmark>('lib_bookmarks');
    setItems('lib_bookmarks', bookmarks.filter(b => b.user_id !== userId));
    
    // 7. Delete notifications
    const notifications = getItems<Notification>('lib_notifications');
    setItems('lib_notifications', notifications.filter(n => n.receiver_id !== userId && n.sender_id !== userId));
    
    // 8. Delete reading lists
    const readingLists = getItems<ReadingList>('lib_reading_lists');
    setItems('lib_reading_lists', readingLists.filter(r => r.user_id !== userId));
    
    // 9. Clear local session if we deleted ourselves
    const session = localStorage.getItem('lib_session');
    if (session) {
      const sessUser = JSON.parse(session);
      if (sessUser.id === userId) {
        localStorage.removeItem('lib_session');
      }
    }
  },

  signOut: async (): Promise<void> => {
    await delay(200);
    localStorage.removeItem('lib_session');
  },

  // --- Profiles ---
  getProfile: async (id: string): Promise<Profile | null> => {
    await delay();
    const profiles = getItems<Profile>('lib_profiles');
    return profiles.find(p => p.id === id) || null;
  },

  getProfileByUsername: async (username: string): Promise<Profile | null> => {
    await delay();
    const profiles = getItems<Profile>('lib_profiles');
    return profiles.find(p => p.username.toLowerCase() === username.toLowerCase()) || null;
  },

  updateProfile: async (id: string, updates: Partial<Profile>): Promise<Profile> => {
    await delay(400);
    const profiles = getItems<Profile>('lib_profiles');
    const index = profiles.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Profile not found');
    
    const updated = { ...profiles[index], ...updates, updated_at: new Date().toISOString() };
    profiles[index] = updated;
    setItems('lib_profiles', profiles);
    return updated;
  },

  // --- Posts ---
  getPosts: async (filters?: {
    status?: 'draft' | 'published';
    category?: string;
    tag?: string;
    authorId?: string;
    search?: string;
  }): Promise<Post[]> => {
    await delay();
    let posts = getItems<Post>('lib_posts');
    const profiles = getItems<Profile>('lib_profiles');

    // Attach authors
    posts = posts.map(post => ({
      ...post,
      author: profiles.find(p => p.id === post.author_id)
    }));

    if (filters) {
      if (filters.status) {
        posts = posts.filter(p => p.status === filters.status);
      }
      if (filters.category && filters.category !== 'All') {
        posts = posts.filter(p => p.category.toLowerCase() === filters.category!.toLowerCase());
      }
      if (filters.tag) {
        posts = posts.filter(p => p.tags.some(t => t.toLowerCase() === filters.tag!.toLowerCase()));
      }
      if (filters.authorId) {
        posts = posts.filter(p => p.author_id === filters.authorId);
      }
      if (filters.search) {
        const query = filters.search.toLowerCase();
        posts = posts.filter(p => 
          p.title.toLowerCase().includes(query) || 
          p.excerpt.toLowerCase().includes(query) ||
          p.content.toLowerCase().includes(query) ||
          p.author?.full_name?.toLowerCase().includes(query) ||
          p.author?.username.toLowerCase().includes(query)
        );
      }
    }

    // Sort by publish date descending by default
    return posts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  getPostBySlug: async (slug: string): Promise<Post | null> => {
    await delay();
    const posts = getItems<Post>('lib_posts');
    const profiles = getItems<Profile>('lib_profiles');
    const post = posts.find(p => p.slug === slug);
    if (!post) return null;
    return {
      ...post,
      author: profiles.find(p => p.id === post.author_id)
    };
  },

  createPost: async (postData: Omit<Post, 'id' | 'views_count' | 'reads_count' | 'likes_count' | 'created_at' | 'updated_at'>): Promise<Post> => {
    await delay(600);
    const posts = getItems<Post>('lib_posts');
    
    // Generate simple slug if conflict
    let slug = postData.slug;
    let count = 0;
    while (posts.some(p => p.slug === slug)) {
      count++;
      slug = `${postData.slug}-${count}`;
    }

    const newPost: Post = {
      ...postData,
      slug,
      id: 'post-' + Math.random().toString(36).substr(2, 9),
      views_count: 0,
      reads_count: 0,
      likes_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    posts.push(newPost);
    setItems('lib_posts', posts);
    return newPost;
  },

  updatePost: async (id: string, updates: Partial<Post>): Promise<Post> => {
    await delay(500);
    const posts = getItems<Post>('lib_posts');
    const index = posts.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Post not found');

    const updated = { 
      ...posts[index], 
      ...updates, 
      updated_at: new Date().toISOString() 
    };
    posts[index] = updated;
    setItems('lib_posts', posts);
    return updated;
  },

  deletePost: async (id: string): Promise<void> => {
    await delay(400);
    let posts = getItems<Post>('lib_posts');
    posts = posts.filter(p => p.id !== id);
    setItems('lib_posts', posts);
  },

  incrementPostViews: async (id: string): Promise<void> => {
    // Silent execution, no delay
    const posts = getItems<Post>('lib_posts');
    const index = posts.findIndex(p => p.id === id);
    if (index !== -1) {
      posts[index].views_count += 1;
      setItems('lib_posts', posts);
    }
  },

  incrementPostReads: async (id: string): Promise<void> => {
    const posts = getItems<Post>('lib_posts');
    const index = posts.findIndex(p => p.id === id);
    if (index !== -1) {
      posts[index].reads_count += 1;
      setItems('lib_posts', posts);
    }
  },

  // --- Comments ---
  getComments: async (postId: string): Promise<Comment[]> => {
    await delay();
    const comments = getItems<Comment>('lib_comments');
    const profiles = getItems<Profile>('lib_profiles');
    
    // Filter by post
    const postComments = comments.filter(c => c.post_id === postId);
    
    // Attach user profile
    const mapped = postComments.map(c => ({
      ...c,
      user: profiles.find(p => p.id === c.user_id)
    }));

    // Organize into thread structure (parent-child)
    const roots = mapped.filter(c => c.parent_id === null);
    const replies = mapped.filter(c => c.parent_id !== null);

    roots.forEach(root => {
      root.replies = replies.filter(r => r.parent_id === root.id)
                            .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    });

    return roots.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  createComment: async (commentData: Omit<Comment, 'id' | 'created_at' | 'updated_at'>): Promise<Comment> => {
    await delay(400);
    const comments = getItems<Comment>('lib_comments');
    const profiles = getItems<Profile>('lib_profiles');

    const newComment: Comment = {
      ...commentData,
      id: 'comment-' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    comments.push(newComment);
    setItems('lib_comments', comments);

    // Create notification if comment is on someone else's post
    const posts = getItems<Post>('lib_posts');
    const post = posts.find(p => p.id === commentData.post_id);
    if (post && post.author_id !== commentData.user_id) {
      await mockService.createNotification({
        receiver_id: post.author_id,
        sender_id: commentData.user_id,
        post_id: post.id,
        comment_id: newComment.id,
        type: commentData.parent_id ? 'reply' : 'comment'
      });
    }

    return {
      ...newComment,
      user: profiles.find(p => p.id === commentData.user_id)
    };
  },

  deleteComment: async (id: string): Promise<void> => {
    await delay(300);
    let comments = getItems<Comment>('lib_comments');
    comments = comments.filter(c => c.id !== id && c.parent_id !== id);
    setItems('lib_comments', comments);
  },

  // --- Reactions ---
  getReactionCounts: async (postId: string): Promise<Record<string, number>> => {
    await delay(100);
    const reactions = getItems<Reaction>('lib_reactions');
    const postReactions = reactions.filter(r => r.post_id === postId);
    
    const counts: Record<string, number> = {
      loved: 0,
      peaceful: 0,
      inspired: 0,
      comforted: 0,
      emotional: 0,
      thoughtful: 0
    };

    postReactions.forEach(r => {
      if (counts[r.type] !== undefined) {
        counts[r.type]++;
      }
    });

    return counts;
  },

  getUserReaction: async (postId: string, userId: string): Promise<Reaction | null> => {
    const reactions = getItems<Reaction>('lib_reactions');
    return reactions.find(r => r.post_id === postId && r.user_id === userId) || null;
  },

  toggleReaction: async (postId: string, userId: string, type: Reaction['type']): Promise<Reaction | null> => {
    await delay(200);
    const reactions = getItems<Reaction>('lib_reactions');
    const posts = getItems<Post>('lib_posts');
    
    const existingIndex = reactions.findIndex(r => r.post_id === postId && r.user_id === userId);
    
    let result: Reaction | null = null;
    let delta = 0;

    if (existingIndex !== -1) {
      const existing = reactions[existingIndex];
      if (existing.type === type) {
        // Toggle off
        reactions.splice(existingIndex, 1);
        delta = -1;
      } else {
        // Change type
        reactions[existingIndex].type = type;
        result = reactions[existingIndex];
      }
    } else {
      // Add new reaction
      const newReaction: Reaction = {
        id: 'reaction-' + Math.random().toString(36).substr(2, 9),
        post_id: postId,
        user_id: userId,
        type,
        created_at: new Date().toISOString()
      };
      reactions.push(newReaction);
      result = newReaction;
      delta = 1;

      // Create notification
      const post = posts.find(p => p.id === postId);
      if (post && post.author_id !== userId) {
        await mockService.createNotification({
          receiver_id: post.author_id,
          sender_id: userId,
          post_id: postId,
          comment_id: null,
          type: 'reaction'
        });
      }
    }

    setItems('lib_reactions', reactions);

    // Update post likes_count
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
      posts[postIndex].likes_count = Math.max(0, posts[postIndex].likes_count + delta);
      setItems('lib_posts', posts);
      
      // Update profile total likes
      const profiles = getItems<Profile>('lib_profiles');
      const authorIndex = profiles.findIndex(p => p.id === posts[postIndex].author_id);
      if (authorIndex !== -1) {
        profiles[authorIndex].total_likes_received = Math.max(0, profiles[authorIndex].total_likes_received + delta);
        setItems('lib_profiles', profiles);
      }
    }

    return result;
  },

  // --- Bookmarks ---
  getBookmarks: async (userId: string): Promise<Bookmark[]> => {
    await delay();
    const bookmarks = getItems<Bookmark>('lib_bookmarks');
    const posts = getItems<Post>('lib_posts');
    const profiles = getItems<Profile>('lib_profiles');

    const userBookmarks = bookmarks.filter(b => b.user_id === userId);
    return userBookmarks.map(b => {
      const post = posts.find(p => p.id === b.post_id);
      return {
        ...b,
        post: post ? { ...post, author: profiles.find(p => p.id === post.author_id) } : undefined
      };
    });
  },

  isBookmarked: async (postId: string, userId: string): Promise<boolean> => {
    const bookmarks = getItems<Bookmark>('lib_bookmarks');
    return bookmarks.some(b => b.post_id === postId && b.user_id === userId);
  },

  toggleBookmark: async (postId: string, userId: string): Promise<boolean> => {
    await delay(200);
    const bookmarks = getItems<Bookmark>('lib_bookmarks');
    const index = bookmarks.findIndex(b => b.post_id === postId && b.user_id === userId);
    
    let bookmarked = false;
    if (index !== -1) {
      bookmarks.splice(index, 1);
    } else {
      bookmarks.push({
        id: 'bookmark-' + Math.random().toString(36).substr(2, 9),
        user_id: userId,
        post_id: postId,
        created_at: new Date().toISOString()
      });
      bookmarked = true;
    }
    
    setItems('lib_bookmarks', bookmarks);
    return bookmarked;
  },

  // --- Follows ---
  getFollowStatus: async (followerId: string, followingId: string): Promise<boolean> => {
    const follows = getItems<Follow>('lib_follows');
    return follows.some(f => f.follower_id === followerId && f.following_id === followingId);
  },

  toggleFollow: async (followerId: string, followingId: string): Promise<boolean> => {
    await delay(300);
    const follows = getItems<Follow>('lib_follows');
    const index = follows.findIndex(f => f.follower_id === followerId && f.following_id === followingId);
    
    let following = false;
    let delta = 0;

    if (index !== -1) {
      follows.splice(index, 1);
      delta = -1;
    } else {
      follows.push({
        follower_id: followerId,
        following_id: followingId,
        created_at: new Date().toISOString()
      });
      following = true;
      delta = 1;

      // Create notification
      await mockService.createNotification({
        receiver_id: followingId,
        sender_id: followerId,
        post_id: null,
        comment_id: null,
        type: 'follow'
      });
    }

    setItems('lib_follows', follows);

    // Update followers / following counts on profiles
    const profiles = getItems<Profile>('lib_profiles');
    const followerIndex = profiles.findIndex(p => p.id === followerId);
    if (followerIndex !== -1) {
      profiles[followerIndex].following_count = Math.max(0, profiles[followerIndex].following_count + delta);
    }
    const followingIndex = profiles.findIndex(p => p.id === followingId);
    if (followingIndex !== -1) {
      profiles[followingIndex].followers_count = Math.max(0, profiles[followingIndex].followers_count + delta);
    }
    setItems('lib_profiles', profiles);

    return following;
  },

  // --- Reading Lists ---
  getReadingLists: async (userId: string): Promise<ReadingList[]> => {
    await delay();
    const lists = getItems<ReadingList>('lib_reading_lists');
    return lists.filter(l => l.user_id === userId);
  },

  createReadingList: async (userId: string, name: string, description: string, isPublic: boolean): Promise<ReadingList> => {
    await delay(300);
    const lists = getItems<ReadingList>('lib_reading_lists');
    const newList: ReadingList = {
      id: 'list-' + Math.random().toString(36).substr(2, 9),
      user_id: userId,
      name,
      description,
      is_public: isPublic,
      created_at: new Date().toISOString(),
      items: []
    };
    lists.push(newList);
    setItems('lib_reading_lists', lists);
    return newList;
  },

  addToList: async (listId: string, postId: string): Promise<void> => {
    await delay(200);
    const lists = getItems<ReadingList>('lib_reading_lists');
    const index = lists.findIndex(l => l.id === listId);
    if (index !== -1) {
      if (!lists[index].items) lists[index].items = [];
      if (!lists[index].items!.includes(postId)) {
        lists[index].items!.push(postId);
        setItems('lib_reading_lists', lists);
      }
    }
  },

  removeFromList: async (listId: string, postId: string): Promise<void> => {
    await delay(200);
    const lists = getItems<ReadingList>('lib_reading_lists');
    const index = lists.findIndex(l => l.id === listId);
    if (index !== -1 && lists[index].items) {
      lists[index].items = lists[index].items!.filter(id => id !== postId);
      setItems('lib_reading_lists', lists);
    }
  },

  // --- Reading History ---
  addToHistory: async (userId: string, postId: string): Promise<void> => {
    const history = getItems<any>('lib_history') || [];
    const existingIndex = history.findIndex((h: any) => h.user_id === userId && h.post_id === postId);
    
    if (existingIndex !== -1) {
      history[existingIndex].last_read_at = new Date().toISOString();
    } else {
      history.push({
        user_id: userId,
        post_id: postId,
        last_read_at: new Date().toISOString()
      });
    }
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('lib_history', JSON.stringify(history));
    }
  },

  getHistory: async (userId: string): Promise<Post[]> => {
    await delay();
    const history = getItems<any>('lib_history') || [];
    const posts = getItems<Post>('lib_posts');
    const profiles = getItems<Profile>('lib_profiles');

    const userHistory = history.filter((h: any) => h.user_id === userId)
                               .sort((a: any, b: any) => new Date(b.last_read_at).getTime() - new Date(a.last_read_at).getTime());

    return userHistory.map((h: any) => {
      const post = posts.find(p => p.id === h.post_id);
      return post ? { ...post, author: profiles.find(p => p.id === post.author_id) } : null;
    }).filter(Boolean) as Post[];
  },

  // --- Notifications ---
  getNotifications: async (userId: string): Promise<Notification[]> => {
    await delay();
    const notifications = getItems<Notification>('lib_notifications');
    const profiles = getItems<Profile>('lib_profiles');
    const posts = getItems<Post>('lib_posts');

    const userNotifications = notifications.filter(n => n.receiver_id === userId);
    
    return userNotifications.map(n => ({
      ...n,
      sender: profiles.find(p => p.id === n.sender_id),
      post: n.post_id ? posts.find(p => p.id === n.post_id) : undefined
    })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  markNotificationsAsRead: async (userId: string): Promise<void> => {
    const notifications = getItems<Notification>('lib_notifications');
    notifications.forEach(n => {
      if (n.receiver_id === userId) {
        n.is_read = true;
      }
    });
    setItems('lib_notifications', notifications);
  },

  createNotification: async (notificationData: Omit<Notification, 'id' | 'is_read' | 'created_at'>): Promise<Notification> => {
    const notifications = getItems<Notification>('lib_notifications');
    const newNotif: Notification = {
      ...notificationData,
      id: 'notification-' + Math.random().toString(36).substr(2, 9),
      is_read: false,
      created_at: new Date().toISOString()
    };
    notifications.push(newNotif);
    setItems('lib_notifications', notifications);
    return newNotif;
  },

  // --- Newsletter ---
  subscribeNewsletter: async (email: string): Promise<void> => {
    await delay(400);
    const subs = getItems<NewsletterSubscriber>('lib_subscribers');
    if (!subs.some(s => s.email.toLowerCase() === email.toLowerCase())) {
      subs.push({
        email: email.toLowerCase(),
        status: 'subscribed',
        created_at: new Date().toISOString()
      });
      setItems('lib_subscribers', subs);
    }
  },

  getSubscribers: async (): Promise<NewsletterSubscriber[]> => {
    await delay();
    return getItems<NewsletterSubscriber>('lib_subscribers');
  },

  // --- Reports ---
  createReport: async (reporterId: string, postId: string | null, commentId: string | null, reason: string): Promise<Report> => {
    await delay(300);
    const reports = getItems<Report>('lib_reports');
    const newReport: Report = {
      id: 'report-' + Math.random().toString(36).substr(2, 9),
      reporter_id: reporterId,
      post_id: postId,
      comment_id: commentId,
      reason,
      status: 'pending',
      created_at: new Date().toISOString()
    };
    reports.push(newReport);
    setItems('lib_reports', reports);
    return newReport;
  },

  getReports: async (): Promise<Report[]> => {
    await delay();
    const reports = getItems<Report>('lib_reports');
    const profiles = getItems<Profile>('lib_profiles');
    const posts = getItems<Post>('lib_posts');
    const comments = getItems<Comment>('lib_comments');

    return reports.map(r => ({
      ...r,
      reporter: profiles.find(p => p.id === r.reporter_id),
      post: r.post_id ? posts.find(p => p.id === r.post_id) : undefined,
      comment: r.comment_id ? comments.find(c => c.id === r.comment_id) : undefined
    })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  updateReportStatus: async (reportId: string, status: Report['status']): Promise<void> => {
    await delay(200);
    const reports = getItems<Report>('lib_reports');
    const index = reports.findIndex(r => r.id === reportId);
    if (index !== -1) {
      reports[index].status = status;
      setItems('lib_reports', reports);
    }
  },

  getAllComments: async (): Promise<Comment[]> => {
    await delay(100);
    return getItems<Comment>('lib_comments');
  },

  getAllReactions: async (): Promise<Reaction[]> => {
    await delay(100);
    return getItems<Reaction>('lib_reactions');
  },

  getAllFollows: async (): Promise<Follow[]> => {
    await delay(100);
    return getItems<Follow>('lib_follows');
  },

  getAllProfiles: async (): Promise<Profile[]> => {
    await delay(100);
    return getItems<Profile>('lib_profiles');
  },

  getAllBookmarks: async (): Promise<Bookmark[]> => {
    await delay(100);
    return getItems<Bookmark>('lib_bookmarks');
  }
};
