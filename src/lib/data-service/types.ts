export interface Profile {
  id: string;
  username: string;
  email: string | null;
  provider: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  website_url: string | null;
  social_links: {
    twitter?: string;
    instagram?: string;
    github?: string;
  };
  role: 'user' | 'writer' | 'admin';
  followers_count: number;
  following_count: number;
  total_likes_received: number;
  created_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  author?: Profile;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  cover_image: string | null;
  status: 'draft' | 'published';
  category: string;
  tags: string[];
  word_count: number;
  character_count: number;
  reading_time: number;
  views_count: number;
  reads_count: number;
  likes_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  user?: Profile;
  content: string;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
  replies?: Comment[];
}

export type ReactionType = 'loved' | 'peaceful' | 'inspired' | 'comforted' | 'emotional' | 'thoughtful';

export interface Reaction {
  id: string;
  post_id: string;
  user_id: string;
  type: ReactionType;
  created_at: string;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
  post?: Post;
}

export interface ReadingList {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_public: boolean;
  created_at: string;
  items?: string[]; // array of post_ids
}

export interface ReadingHistory {
  user_id: string;
  post_id: string;
  last_read_at: string;
}

export interface Notification {
  id: string;
  receiver_id: string;
  sender_id: string;
  sender?: Profile;
  post_id: string | null;
  post?: Post;
  comment_id: string | null;
  type: 'like' | 'reaction' | 'comment' | 'reply' | 'follow';
  is_read: boolean;
  created_at: string;
}

export interface NewsletterSubscriber {
  email: string;
  status: 'subscribed' | 'unsubscribed';
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  reporter?: Profile;
  post_id: string | null;
  post?: Post;
  comment_id: string | null;
  comment?: Comment;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  created_at: string;
}
