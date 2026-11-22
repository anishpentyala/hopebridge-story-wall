import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2 } from 'lucide-react';
import { moderateStoryText } from '@/lib/contentModeration';
import { listComments, submitComment } from '@/lib/localStories';
import ReportButton from './ReportButton';
import CrisisSupportCard from './CrisisSupportCard';

export default function CommentsSection({ storyId }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [moderationError, setModerationError] = useState('');
  const [crisisMessage, setCrisisMessage] = useState('');

  // Load comments from Supabase on mount
  useEffect(() => {
    const loadComments = async () => {
      try {
        setComments(await listComments(storyId));
      } catch (err) {
        console.error('Failed to load comments:', err);
      } finally {
        setIsLoading(false);
      }
    };
    if (storyId) loadComments();
  }, [storyId]);

  const handleCommentChange = (e) => {
    setNewComment(e.target.value);
    if (moderationError) setModerationError('');
    if (crisisMessage) setCrisisMessage('');
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim() || isSubmitting) return;

    // Quick client-side check; the server applies its own independent checks.
    const moderation = moderateStoryText({ title: '', content: newComment.trim() });
    if (!moderation.isClean) {
      setModerationError("Your comment couldn't be posted because it contains profanity or inappropriate language. Please keep the community respectful.");
      return;
    }

    setIsSubmitting(true);
    setModerationError('');
    setCrisisMessage('');
    try {
      const comment = await submitComment({ storyId, content: newComment.trim() });
      if (comment) {
        setComments((prev) => [...prev, comment]);
      }
      setNewComment('');
    } catch (err) {
      // Show the server's message as-is so a supportive crisis message is never replaced by a generic error.
      if (err?.crisisSupport) {
        setCrisisMessage(err.message);
      } else {
        setModerationError(err?.message || 'Your comment could not be posted.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="px-6 py-4 bg-gray-50 border-t border-blue-100 space-y-4">

      {/* Comment Input */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <Input
            value={newComment}
            onChange={handleCommentChange}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSubmitComment()}
            placeholder="Share your thoughts anonymously..."
            aria-label="Add a comment, posted anonymously"
            maxLength={300}
            className={`text-gray-900 rounded-lg bg-white ${moderationError ? 'border-red-400 focus-visible:ring-red-400' : 'border-blue-200'}`}
          />
          <Button
            onClick={handleSubmitComment}
            disabled={isSubmitting || !newComment.trim()}
            size="icon"
            aria-label="Post comment"
            className="bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50">
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
        <AnimatePresence>
          {moderationError && (
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex items-start gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-600">{moderationError}</p>
            </motion.div>
          )}
        </AnimatePresence>
        {crisisMessage && <CrisisSupportCard message={crisisMessage} compact />}
      </div>

      {/* Comments */}
      {isLoading ? (
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading comments...
        </div>
      ) : comments.length > 0 ? (
        <div className="space-y-3 mt-4">
          {comments.map((comment) => (
            <motion.div
              key={comment.id}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-white rounded-lg border border-blue-100">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  A
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-700 break-words">Anonymous</p>
                  <p className="text-sm text-gray-700 mt-1 break-words">{comment.content}</p>
                  {comment.id && (
                    <ReportButton contentType="comment" contentId={String(comment.id)} className="mt-1" />
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-500">No comments yet. Be the first!</p>
      )}
    </motion.div>
  );
}
