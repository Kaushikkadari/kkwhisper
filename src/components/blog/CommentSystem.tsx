'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataService, Comment } from '../../lib/data-service';
import { Trash2, CornerDownRight, MessageSquare, Send } from 'lucide-react';

interface CommentSystemProps {
  postId: string;
}

export default function CommentSystem({ postId }: CommentSystemProps) {
  const { user, profile } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadComments = async () => {
    try {
      const list = await dataService.getComments(postId);
      setComments(list);
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  };

  useEffect(() => {
    loadComments();
  }, [postId]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;
    setLoading(true);
    try {
      await dataService.createComment({
        post_id: postId,
        user_id: user.id,
        content: newComment,
        parent_id: null
      });
      setNewComment('');
      await loadComments();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent, parentId: string) => {
    e.preventDefault();
    if (!user || !replyText.trim()) return;
    setLoading(true);
    try {
      await dataService.createComment({
        post_id: postId,
        user_id: user.id,
        content: replyText,
        parent_id: parentId
      });
      setReplyText('');
      setReplyToId(null);
      await loadComments();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    try {
      await dataService.deleteComment(id);
      await loadComments();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 font-manrope text-sm transition-all duration-300">
      <div className="flex items-center gap-2 border-b border-border-custom pb-4">
        <MessageSquare className="w-5 h-5 text-accent-gold" />
        <h3 className="font-playfair text-xl font-bold text-text-primary">
          Comments ({comments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0)})
        </h3>
      </div>

      {/* Main Comment Box */}
      {user ? (
        <form onSubmit={handleSubmitComment} className="space-y-3">
          <textarea
            placeholder="Share your thoughts on this writing..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            required
            className="w-full p-3 border border-border-custom rounded-lg bg-bg-card font-manrope text-sm text-text-primary placeholder:text-text-muted/40 focus:outline-none focus:ring-1 focus:ring-accent-gold/45 focus:border-accent-gold/45"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !newComment.trim()}
              className="px-5 py-1.5 rounded-full bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base transition-colors flex items-center gap-1.5 font-semibold text-xs disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Comment</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="p-4 border border-border-custom rounded-lg text-center bg-bg-secondary/40 text-text-muted">
          Please <a href="/auth" className="text-accent-gold hover:underline font-semibold">sign in</a> to participate in the conversation.
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-6">
        {comments.length === 0 ? (
          <p className="text-text-muted italic text-center py-6 text-xs">No comments yet. Be the first to share your thoughts.</p>
        ) : (
          <div className="divide-y divide-border-custom/50">
            {comments.map((comment) => (
              <div key={comment.id} className="py-5 space-y-4">
                
                {/* Comment Content */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent-gold/10 text-accent-gold flex items-center justify-center font-playfair font-bold text-sm">
                      {comment.user?.full_name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-text-primary">{comment.user?.full_name || comment.user?.username}</span>
                        <span className="text-[10px] text-text-muted">
                          {new Date(comment.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-text-primary mt-1.5 whitespace-pre-wrap leading-relaxed">
                        {comment.content}
                      </p>
                    </div>
                  </div>

                  {/* Actions (Delete if owner) */}
                  {(user?.id === comment.user_id || profile?.role === 'admin') && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-text-muted hover:text-red-500 p-1 rounded transition-colors cursor-pointer"
                      title="Delete Comment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Reply triggers */}
                {user && replyToId !== comment.id && (
                  <div className="pl-11">
                    <button
                      onClick={() => {
                        setReplyToId(comment.id);
                        setReplyText('');
                      }}
                      className="text-xs text-accent-gold hover:underline font-semibold cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                )}

                {/* Reply Form */}
                {replyToId === comment.id && (
                  <form onSubmit={(e) => handleSubmitReply(e, comment.id)} className="pl-11 space-y-2">
                    <textarea
                      placeholder="Write a reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={2}
                      required
                      className="w-full p-2.5 border border-border-custom rounded-lg bg-bg-card font-manrope text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-gold/40 focus:border-accent-gold/40"
                    />
                    <div className="flex justify-end gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setReplyToId(null)}
                        className="px-3.5 py-1 border border-border-custom rounded-full text-text-muted hover:text-text-primary cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading || !replyText.trim()}
                        className="px-4 py-1 rounded-full bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base font-semibold transition-colors cursor-pointer"
                      >
                        Send
                      </button>
                    </div>
                  </form>
                )}

                {/* Replies list */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="pl-11 space-y-4 pt-4">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex justify-between items-start gap-4 bg-bg-secondary/20 p-3 rounded-lg border border-border-custom/30">
                        <div className="flex items-start gap-3">
                          <CornerDownRight className="w-4 h-4 text-text-muted/50 mt-1 flex-shrink-0" />
                          <div className="w-6 h-6 rounded-full bg-accent-gold/10 text-accent-gold flex items-center justify-center font-playfair font-bold text-xs">
                            {reply.user?.full_name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-xs text-text-primary">{reply.user?.full_name || reply.user?.username}</span>
                              <span className="text-[9px] text-text-muted">
                                {new Date(reply.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                            <p className="text-text-primary mt-1 text-xs whitespace-pre-wrap leading-relaxed">
                              {reply.content}
                            </p>
                          </div>
                        </div>

                        {/* Delete Reply */}
                        {(user?.id === reply.user_id || profile?.role === 'admin') && (
                          <button
                            onClick={() => handleDelete(reply.id)}
                            className="text-text-muted hover:text-red-500 p-1 rounded transition-colors cursor-pointer"
                            title="Delete Reply"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
