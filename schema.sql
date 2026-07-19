-- ==========================================
-- PREMIUM POETRY & WRITING PLATFORM SCHEMA
-- ==========================================
-- This script configures the database schema for Supabase / PostgreSQL.
-- Run this in your Supabase SQL Editor.

-- Enable UUID generation extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE (linked to Auth.Users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  username text unique not null,
  email text,
  provider text,
  full_name text,
  avatar_url text,
  bio text,
  website_url text,
  social_links jsonb default '{}'::jsonb,
  role text default 'user' check (role in ('user', 'writer', 'admin')),
  followers_count integer default 0,
  following_count integer default 0,
  total_likes_received integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.profiles enable row level security;

-- Create Profile RLS policies
create policy "Public profiles are viewable by everyone" on public.profiles
  for select using (true);

create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id);

-- Trigger to automatically create a profile record when a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, email, provider, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.app_metadata->>'provider', 'email'),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    case 
      when new.email = 'kaushik@whisper.com' then 'admin'
      else 'writer'
    end
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. POSTS TABLE (Poems, Essays, Reflections, Short Stories, Quotes)
create table public.posts (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  slug text unique not null,
  content text not null,
  excerpt text,
  cover_image text,
  status text default 'draft' check (status in ('draft', 'published')),
  category text default 'Poems' not null,
  tags text[] default '{}'::text[],
  word_count integer default 0,
  character_count integer default 0,
  reading_time integer default 0,
  views_count integer default 0,
  reads_count integer default 0,
  likes_count integer default 0,
  published_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes for performance filtering
create index idx_posts_slug on public.posts (slug);
create index idx_posts_status on public.posts (status);
create index idx_posts_author on public.posts (author_id);
create index idx_posts_category on public.posts (category);

-- Enable RLS on Posts
alter table public.posts enable row level security;

-- RLS policies
create policy "Anyone can view published posts" on public.posts
  for select using (status = 'published');

create policy "Authors can view all their own posts" on public.posts
  for select using (auth.uid() = author_id);

create policy "Authors can insert their own posts" on public.posts
  for insert with check (auth.uid() = author_id);

create policy "Authors can update their own posts" on public.posts
  for update using (auth.uid() = author_id);

create policy "Authors can delete their own posts" on public.posts
  for delete using (auth.uid() = author_id);


-- 3. COMMENTS TABLE (Discussion thread)
create table public.comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  parent_id uuid references public.comments(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Comments
alter table public.comments enable row level security;

create policy "Anyone can read comments" on public.comments
  for select using (true);

create policy "Authenticated users can post comments" on public.comments
  for insert with check (auth.uid() = user_id);

create policy "Owners or Admins can delete comments" on public.comments
  for delete using (auth.uid() = user_id or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));


-- 4. REACTIONS TABLE (Loved, Peaceful, Inspired, Comforted, Emotional, Thoughtful)
create table public.reactions (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('loved', 'peaceful', 'inspired', 'comforted', 'emotional', 'thoughtful')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (post_id, user_id)
);

-- Enable RLS
alter table public.reactions enable row level security;

create policy "Reactions are visible to everyone" on public.reactions
  for select using (true);

create policy "Authenticated users can react" on public.reactions
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own reaction" on public.reactions
  for update using (auth.uid() = user_id);

create policy "Users can delete their own reaction" on public.reactions
  for delete using (auth.uid() = user_id);


-- 5. FOLLOWS TABLE (Writer relationship card)
create table public.follows (
  follower_id uuid references public.profiles(id) on delete cascade,
  following_id uuid references public.profiles(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (follower_id, following_id)
);

alter table public.follows enable row level security;

create policy "Follow stats are public" on public.follows
  for select using (true);

create policy "Users can follow others" on public.follows
  for insert with check (auth.uid() = follower_id);

create policy "Users can unfollow others" on public.follows
  for delete using (auth.uid() = follower_id);


-- 6. BOOKMARKS TABLE (Saved posts list)
create table public.bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, post_id)
);

alter table public.bookmarks enable row level security;

create policy "Bookmarks are private to owner" on public.bookmarks
  for select using (auth.uid() = user_id);

create policy "Users can bookmark posts" on public.bookmarks
  for insert with check (auth.uid() = user_id);

create policy "Users can delete bookmark" on public.bookmarks
  for delete using (auth.uid() = user_id);


-- 7. READING LISTS TABLE (playlists of writings)
create table public.reading_lists (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  description text,
  is_public boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.reading_lists enable row level security;

create policy "Public lists are viewable by anyone" on public.reading_lists
  for select using (is_public = true or auth.uid() = user_id);

create policy "Users can manage their lists" on public.reading_lists
  for all using (auth.uid() = user_id);


-- 8. READING LIST ITEMS
create table public.reading_list_items (
  reading_list_id uuid references public.reading_lists(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (reading_list_id, post_id)
);

alter table public.reading_list_items enable row level security;

create policy "List items are viewable if list is accessible" on public.reading_list_items
  for select using (exists (
    select 1 from public.reading_lists rl where rl.id = reading_list_id and (rl.is_public = true or rl.user_id = auth.uid())
  ));

create policy "List owners can insert items" on public.reading_list_items
  for insert with check (exists (
    select 1 from public.reading_lists rl where rl.id = reading_list_id and rl.user_id = auth.uid()
  ));

create policy "List owners can delete items" on public.reading_list_items
  for delete using (exists (
    select 1 from public.reading_lists rl where rl.id = reading_list_id and rl.user_id = auth.uid()
  ));


-- 9. READING HISTORY TABLE (Reading history tracking)
create table public.reading_history (
  user_id uuid references public.profiles(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  last_read_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (user_id, post_id)
);

alter table public.reading_history enable row level security;

create policy "Reading history is private to user" on public.reading_history
  for select using (auth.uid() = user_id);

create policy "Users can log reading history" on public.reading_history
  for insert with check (auth.uid() = user_id);

create policy "Users can update history timestamp" on public.reading_history
  for update using (auth.uid() = user_id);


-- 10. NOTIFICATIONS TABLE
create table public.notifications (
  id uuid default gen_random_uuid() primary key,
  receiver_id uuid references public.profiles(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  type text not null check (type in ('like', 'reaction', 'comment', 'reply', 'follow')),
  is_read boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.notifications enable row level security;

create policy "Users can read their own notifications" on public.notifications
  for select using (auth.uid() = receiver_id);

create policy "System/Users can insert notifications" on public.notifications
  for insert with check (auth.uid() = sender_id);

create policy "Users can mark their own notifications as read" on public.notifications
  for update using (auth.uid() = receiver_id);


-- 11. NEWSLETTER SUBSCRIBERS TABLE
create table public.newsletter_subscribers (
  email text primary key,
  status text default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.newsletter_subscribers enable row level security;

create policy "Newsletter is viewable by admin" on public.newsletter_subscribers
  for select using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Anyone can subscribe to newsletter" on public.newsletter_subscribers
  for insert with check (true);


-- 12. REPORTS TABLE (abuse tracking)
create table public.reports (
  id uuid default gen_random_uuid() primary key,
  reporter_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  reason text not null,
  status text default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.reports enable row level security;

create policy "Reports are viewable by admin" on public.reports
  for select using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Authenticated users can submit reports" on public.reports
  for insert with check (auth.uid() = reporter_id);

create policy "Admins can update reports" on public.reports
  for update using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));


-- ==========================================
-- ANALYTICS HELPER FUNCTIONS (RPCs)
-- ==========================================

-- RPC for incrementing views count on a post
create or replace function public.increment_views(post_id uuid)
returns void as $$
begin
  update public.posts
  set views_count = views_count + 1
  where id = post_id;
end;
$$ language plpgsql security definer;

-- RPC for incrementing reads count on a post
create or replace function public.increment_reads(post_id uuid)
returns void as $$
begin
  update public.posts
  set reads_count = reads_count + 1
  where id = post_id;
end;
$$ language plpgsql security definer;

-- Secure admin RPC to permanently delete a user account from auth.users (cascades to public tables)
create or replace function public.delete_user_by_admin(target_user_id uuid)
returns void as $$
begin
  -- Validate that the caller is indeed an administrator
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  ) then
    raise exception 'Access Denied: Only administrators can delete users.';
  end if;

  -- Delete from auth.users (which cascades to public.profiles and all other tables)
  delete from auth.users where id = target_user_id;
end;
$$ language plpgsql security definer;
