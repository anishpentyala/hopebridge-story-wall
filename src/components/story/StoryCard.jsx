import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import CommentsSection from './CommentsSection';
import StoryMediaViewer from './StoryMediaViewer';
import ReportButton from './ReportButton';

const topicLabels = {
  cultural_identity: 'Cultural Identity',
  academic_stress: 'Academic Pressure',
  family_pressures: 'Family Disconnect'
};

const FULL_STORY_THRESHOLD = 190;

export default function StoryCard({ story, onLike, isLiked, isAdmin, onDelete, onApprove }) {
  const [showComments, setShowComments] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showFullText, setShowFullText] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const contentRef = useRef(null);

  const safeTopic = topicLabels[story.topic] ? story.topic : 'family_pressures';
  const authorName = 'Anonymous';
  const createdDate = story.created_date ? new Date(story.created_date) : new Date();
  const displayDate = Number.isNaN(createdDate.getTime()) ? new Date() : createdDate;
  const isPending = story.status === 'pending_review';
  const isLongStory = isTruncated || (story.content || '').length > FULL_STORY_THRESHOLD;

  useEffect(() => {
    const checkTruncation = () => {
      const el = contentRef.current;
      if (el) setIsTruncated(el.scrollHeight > el.clientHeight + 1);
    };
    checkTruncation();
    window.addEventListener('resize', checkTruncation);
    return () => window.removeEventListener('resize', checkTruncation);
  }, [story.content]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative overflow-hidden rounded-[14px] bg-white transition-all"
      style={{
        border: '1px solid #d7e0ee',
        boxShadow: isHovered ? '0 12px 30px rgba(23,49,110,0.16)' : '0 8px 22px rgba(23,49,110,0.08)'
      }}>

      {/* Admin moderation buttons */}
      {isAdmin && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          {showDeleteConfirm ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 bg-white rounded-full shadow-lg border border-gray-200 px-2 py-1">
              <span className="text-xs text-gray-600 font-medium px-1">Delete?</span>
              <button
                onClick={() => { onDelete?.(story.id); setShowDeleteConfirm(false); }}
                className="w-7 h-7 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-colors"
                title="Confirm delete">
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-600 flex items-center justify-center transition-colors"
                title="Cancel">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ) : (
            <>
              {isPending && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onApprove?.(story.id)}
                  className="w-8 h-8 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center shadow-md transition-colors"
                  title="Approve post"
                  aria-label="Approve post">
                  <Check className="w-4 h-4" />
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowDeleteConfirm(true)}
                className="w-8 h-8 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-md transition-colors"
                title="Delete post"
                aria-label="Delete post">
                <X className="w-4 h-4 stroke-[3]" />
              </motion.button>
            </>
          )}
        </div>
      )}

      {/* Header */}
      <div className="relative pt-5 px-5 text-center">
        <h3 className="text-[15px] font-bold" style={{ color: '#17316e' }}>{authorName}</h3>
        <p className="text-xs mt-0.5" style={{ color: '#6b7894' }}>{format(displayDate, 'MMM d, yyyy')}</p>
      </div>

      {/* Content */}
      <div className="relative px-3 pt-3 pb-2 flex justify-center">
        <div
          className="relative overflow-hidden rounded-[28px] px-5 pt-[18px] pb-[22px] w-full"
          style={{
            backgroundColor: '#f1f5ff',
            border: '5px solid #acc5ef',
            backgroundImage:
              'radial-gradient(circle at 8% 8%, rgba(190,219,255,0.5) 0 38px, transparent 39px), radial-gradient(circle at 94% 92%, rgba(190,219,255,0.38) 0 46px, transparent 47px)'
          }}>
          <div className="relative flex flex-col items-center text-center">
            <img
              src="/images/hopebridge-logo-primary.svg"
              alt="HopeBridge"
              className="h-6 w-auto object-contain mb-2.5" />

            <h4 className="text-[17px] font-bold mb-[15px]" style={{ color: '#17316e' }}>
              Topic: {topicLabels[safeTopic]}
            </h4>

            <p
              ref={contentRef}
              className="w-full text-[16px] leading-[25px] line-clamp-3 break-words text-left whitespace-pre-wrap"
              style={{
                color: '#26385f',
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0, transparent 23px, rgba(23,49,110,0.58) 24px, rgba(23,49,110,0.58) 25px)'
              }}>
              {story.content}
            </p>
          </div>
        </div>
      </div>

      {/* Media */}
      {(story.media_urls?.length > 0 || story.audio_url) && (
        <div className="relative px-5 py-4 border-t border-blue-100">
          <StoryMediaViewer media_urls={story.media_urls} audio_url={story.audio_url} />
        </div>
      )}

      {/* Actions */}
      <div className="relative px-5 py-3.5 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 min-w-0">
          {isLongStory && (
            <button
              onClick={() => setShowFullText(true)}
              className="p-[5px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors hover:opacity-75"
              style={{ color: '#2563eb' }}>
              Read full story
            </button>
          )}
          {!isPending && (
            <button
              onClick={() => setShowComments(!showComments)}
              className="p-[5px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors hover:opacity-75"
              style={{ color: '#2563eb' }}>
              Comments{story.comments_count > 0 ? ` (${story.comments_count})` : ''}
            </button>
          )}
          {story.tags && story.tags.length > 0 && (
            <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-600 text-xs ml-1 whitespace-nowrap">
              #{story.tags[0].replace(/_/g, ' ')}
            </Badge>
          )}
        </div>

        {isPending ? (
          <span className="text-xs font-semibold text-amber-700">Pending review</span>
        ) : (
          <div className="flex items-center gap-3 shrink-0">
            <ReportButton contentType="story" contentId={String(story.id)} />
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onLike(story.id)}
              className="flex items-center gap-1.5 transition-colors"
              aria-label={isLiked ? 'Unlike this story' : 'Like this story'}
              aria-pressed={Boolean(isLiked)}
              style={{ color: isLiked ? '#e11d48' : '#17316e' }}>
              <Heart className={`w-[18px] h-[18px] ${isLiked ? 'fill-current' : ''}`} />
              <span className="text-sm font-semibold">{story.likes}</span>
            </motion.button>
          </div>
        )}
      </div>

      {/* Comments Section */}
      {showComments && !isPending && (
        <CommentsSection storyId={story.id} />
      )}

      {/* Full Text Modal */}
      <AnimatePresence>
        {showFullText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowFullText(false)}
            className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 cursor-pointer">
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto cursor-auto shadow-2xl">
              
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-blue-100 p-6 relative">
                <button
                  onClick={() => setShowFullText(false)}
                  className="absolute top-4 right-4 z-50 bg-gray-900 hover:bg-black text-white p-2 rounded-full transition-all shadow-xl">
                  <X className="w-5 h-5" />
                </button>
                <div className="flex-1 min-w-0 pr-12">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 break-words">{story.title}</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center text-white font-bold">
                      {authorName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{authorName}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        {format(displayDate, 'MMM d, yyyy')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">


                {/* Full Story Text */}
                <div className="prose prose-blue max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap break-words text-base">
                    {story.content}
                  </p>
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
