import React from 'react';
import Link from 'next/link';
import { Post } from '../../lib/data-service';
import { Clock, Calendar, Heart } from 'lucide-react';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const publishDate = post.published_at 
    ? new Date(post.published_at).toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      }) 
    : new Date(post.created_at).toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });

  return (
    <article className="group bg-bg-card border border-border-custom rounded-xl p-6 transition-all duration-300 hover:border-accent-gold/40 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between h-full">
      <div className="space-y-4">
        {/* Category & Date */}
        <div className="flex items-center justify-between font-manrope text-xs tracking-wider uppercase text-text-muted">
          <span className="text-accent-gold font-semibold">{post.category}</span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {publishDate}
          </span>
        </div>

        {/* Title */}
        <Link href={`/blog/${post.slug}`}>
          <h3 className="font-playfair text-xl md:text-2xl font-bold text-text-primary group-hover:text-accent-gold transition-colors duration-300 line-clamp-2 leading-snug">
            {post.title}
          </h3>
        </Link>

        {/* Excerpt */}
        <p className="font-manrope text-sm text-text-muted leading-relaxed line-clamp-3">
          {post.excerpt}
        </p>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between border-t border-border-custom pt-4 mt-6 font-manrope text-xs text-text-muted">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-accent-gold/10 text-accent-gold flex items-center justify-center font-playfair font-bold text-[10px]">
            {post.author?.full_name?.charAt(0) || post.author?.username?.charAt(0) || 'A'}
          </div>
          <span className="font-medium truncate max-w-[100px]">
            {post.author?.full_name || post.author?.username || 'Anonymous'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {post.reading_time} min
          </span>
          <span className="flex items-center gap-1 text-accent-gold/80">
            <Heart className="w-3.5 h-3.5 fill-accent-gold/10" />
            {post.likes_count}
          </span>
        </div>
      </div>
    </article>
  );
}
