import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { useSearchParams, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { X, Megaphone, Users, Award, Clock } from 'lucide-react';
import StoryFilters from '@/components/story/StoryFilters';
import StoryCard from '@/components/story/StoryCard';
import StoryComposer from '@/components/story/StoryComposer';
import FeaturedStories from '@/components/story/FeaturedStories';
import StoryInsights from '@/components/story/StoryInsights';
import PendingStoriesPanel from '@/components/story/PendingStoriesPanel';
import RemoveMyStory from '@/components/story/RemoveMyStory';
import StorySearchFilters from '@/components/story/StorySearchFilters';
import BackgroundElements from '@/components/BackgroundElements';
import { listSupabaseStories, likeStory, unlikeStory, adminLogin, adminLogout, adminDeleteStory, getAdminSession } from '@/lib/localStories';
import { toast } from '@/components/ui/use-toast';
import './StoryProject.css';

const VALID_TOPICS = ['cultural_identity', 'academic_stress', 'family_pressures'];
const LIKED_STORIES_KEY = 'hopebridge_liked_stories';
const STORIES_PER_PAGE = 24;

// Which stories this browser has liked (non-sensitive convenience; storage may be unavailable).
const readLikedStories = () => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(LIKED_STORIES_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string' || typeof id === 'number').slice(0, 500) : [];
  } catch {
    return [];
  }
};

const writeLikedStories = (ids) => {
  try {
    window.localStorage.setItem(LIKED_STORIES_KEY, JSON.stringify(ids.slice(-500)));
  } catch {
    // ignore
  }
};

export default function StoryProject() {
  const [searchParams] = useSearchParams();
  const [stories, setStories] = useState([]);
  const [filteredStories, setFilteredStories] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(() => {
    const topic = searchParams.get('topic');
    return VALID_TOPICS.includes(topic) ? topic : null;
  });
  const [likedStories, setLikedStories] = useState(readLikedStories);
  const [isLoading, setIsLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(STORIES_PER_PAGE);

  // Start from the first page again whenever the topic or search filters change.
  useEffect(() => {
    setVisibleCount(STORIES_PER_PAGE);
  }, [selectedTopic, filteredStories]);

  // Secret admin mode - click the "o" in "Story" 3 times, then enter password
  const [isAdmin, setIsAdmin] = useState(() => Boolean(getAdminSession()));
  const [oClickCount, setOClickCount] = useState(0);
  const oClickTimer = useRef(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleOClick = (e) => {
    e.stopPropagation();
    if (isAdmin) {
      setIsAdmin(false);
      adminLogout();
      window.dispatchEvent(new Event('hb_admin_change'));
      return;
    }
    const newCount = oClickCount + 1;
    setOClickCount(newCount);
    clearTimeout(oClickTimer.current);
    oClickTimer.current = setTimeout(() => setOClickCount(0), 2000);
    if (newCount >= 3) {
      setOClickCount(0);
      clearTimeout(oClickTimer.current);
      setPasswordInput('');
      setPasswordError('');
      setShowPasswordModal(true);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setPasswordError('');
    try {
      await adminLogin(passwordInput);
      setIsAdmin(true);
      window.dispatchEvent(new Event('hb_admin_change'));
      setShowPasswordModal(false);
      setPasswordInput('');
    } catch (err) {
      setPasswordError(err?.message || 'Incorrect password.');
      setPasswordInput('');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleDeleteStory = async (storyId) => {
    try {
      await adminDeleteStory(storyId);
      setStories((prev) => prev.filter((s) => s.id !== storyId));
      setFilteredStories((prev) => prev.filter((s) => s.id !== storyId));
    } catch (error) {
      console.error('Failed to delete story:', error);
      toast({ title: "Couldn't delete story", description: error?.message, variant: 'destructive' });
    }
  };

  // Load stories
  useEffect(() => {
    const loadStories = async () => {
      try {
        const supabaseStories = await listSupabaseStories();
        setStories(supabaseStories);
        setFilteredStories(supabaseStories);
      } catch (error) {
        console.error('Failed to load stories:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadStories();
  }, []);

  const reloadStories = async () => {
    const supabaseStories = await listSupabaseStories();
    setStories(supabaseStories);
    setFilteredStories(supabaseStories);
  };

  // Handle like
  const handleLike = useCallback(async (storyId) => {
    const story = stories.find((s) => s.id === storyId);
    if (!story) return;

    const wasLiked = likedStories.includes(storyId);
    const applyLikes = (likes) => {
      const update = (list) => list.map((s) => (s.id === storyId ? { ...s, likes } : s));
      setStories(update);
      setFilteredStories(update);
    };
    const setLiked = (liked) => {
      setLikedStories((prev) => {
        const next = liked ? [...prev.filter((id) => id !== storyId), storyId] : prev.filter((id) => id !== storyId);
        writeLikedStories(next);
        return next;
      });
    };

    // Optimistic update, rolled back if the server rejects it.
    setLiked(!wasLiked);
    applyLikes(wasLiked ? Math.max(0, story.likes - 1) : story.likes + 1);

    try {
      const serverLikes = await (wasLiked ? unlikeStory(storyId) : likeStory(storyId));
      if (typeof serverLikes === 'number') applyLikes(serverLikes);
    } catch (error) {
      console.error('Failed to update like:', error);
      setLiked(wasLiked);
      applyLikes(story.likes);
      toast({ title: "Couldn't update your like", description: error?.message, variant: 'destructive' });
    }
  }, [likedStories, stories]);

  const topicFilteredStories = selectedTopic ?
  filteredStories.filter((s) => s.topic === selectedTopic) :
  filteredStories;

  const featuredStories = stories.filter((s) => s.featured).slice(0, 2);
  const allOtherStories = topicFilteredStories.filter((s) => !s.featured);

  const topicCounts = stories.reduce((acc, story) => {
    const topic = story.topic || 'N/A';
    acc[topic] = (acc[topic] || 0) + 1;
    return acc;
  }, {});
  
  const topTopicEntry = Object.entries(topicCounts).sort(([, a], [, b]) => b - a)[0];
  
  const stats = {
    total: stories.length,
    topTopic: topTopicEntry ? topTopicEntry[0] : 'N/A',
    totalLikes: stories.reduce((sum, story) => sum + Number(story.likes || 0), 0),
    totalComments: stories.reduce((sum, story) => sum + Number(story.comments_count || 0), 0),
    topicCounts
  };

  return (
    <MotionConfig reducedMotion="always" transition={{ duration: 0 }}>
      <div className="story-project-no-transitions min-h-screen bg-blue-50 relative overflow-hidden">

      {/* ── Admin password modal ── */}
      <AnimatePresence>
        {showPasswordModal && (
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPasswordModal(false)}
            className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-4"
          >
            <motion.div
              initial={false}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 16 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-black text-gray-900">Admin Access</h2>
                </div>
                <button onClick={() => setShowPasswordModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                  <input
                    type="password"
                    autoFocus
                    value={passwordInput}
                    onChange={(e) => { setPasswordInput(e.target.value); setPasswordError(''); }}
                    placeholder="Enter admin password"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  {passwordError && (
                    <p className="text-red-500 text-xs mt-1.5 font-medium">{passwordError}</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition-colors text-sm"
                >
                  {isLoggingIn ? 'Checking...' : 'Unlock'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0"
        style={{ backgroundColor: '#f8fbff' }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          opacity: 0.55,
          backgroundImage: 'url("/images/backgrounds/story-project-brick.svg")',
          backgroundPosition: 'top left',
          backgroundRepeat: 'repeat',
          backgroundSize: '836px auto'
        }}
      />
      <BackgroundElements />
      {/* Story Project introduction */}
      <section data-navbar-theme="light" className="relative pt-24 pb-4 px-6 lg:px-8 sm:pt-28 sm:pb-6">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}>

            <motion.h1
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-black text-blue-600 leading-tight mb-2 tracking-tight">
              St<span
                onClick={handleOClick}
                className="cursor-default select-none"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >o</span>ry Wall
            </motion.h1>

            {isAdmin && (
              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 border border-red-300 text-red-700 text-sm font-semibold mb-4">
                Admin Mode Active
              </motion.div>
            )}
            
            <motion.p 
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-2 text-lg text-gray-900 leading-relaxed max-w-3xl mx-auto font-normal">
              Choose a topic, respond to a guided prompt, and share your experience anonymously with other Asian American teens.
            </motion.p>

          </motion.div>
        </div>
      </section>

      {/* Learn More About the Story Project */}
      <section className="relative pb-5 px-6 lg:px-8">
        <div className="max-w-3xl mx-auto relative z-10">
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white border border-blue-200 rounded-2xl px-6 py-5 shadow-md text-center"
          >
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-1">
              Want to learn more about the Story Project?
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto mb-3 text-sm sm:text-base">
              Check out the recap and photos of everything we&apos;ve done for the Story Project so far.
            </p>
            <Link
              to={createPageUrl('StoryProjectRecap')}
              className="inline-flex items-center gap-2 font-bold px-6 py-2.5 min-h-[44px] rounded-full text-white bg-blue-600 hover:bg-blue-700 shadow-md hover:-translate-y-0.5 transition-all"
            >
              Click Here
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Story Project Advocates */}
      <section className="relative pb-6 px-6 lg:px-8 sm:pb-8">
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white border border-blue-200 rounded-2xl px-6 py-5 shadow-md"
          >
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-1">
              Become a Story Project Advocate!
            </h2>
            <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto mb-4">
              Hope Bridge is a youth-led initiative building the first teen digital story database for the mental health community. We&apos;re recruiting Story Project Advocates in schools around the world to help fill that database with a real, global teen perspective.
            </p>

            <div className="grid sm:grid-cols-3 gap-3 text-left mb-4">
              <div className="bg-blue-50 rounded-xl p-3.5">
                <Megaphone className="w-5 h-5 text-blue-600 mb-1" />
                <h3 className="font-bold text-gray-900 mb-1">What You&apos;d Do</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Run two presentations a month at schools, clubs, or wherever teens gather, and invite them to share their stories with a QR code.
                </p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3.5">
                <Users className="w-5 h-5 text-blue-600 mb-1" />
                <h3 className="font-bold text-gray-900 mb-1">Who We&apos;re Looking For</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Students aged 15&ndash;24, anywhere in the world, who care about mental health and cultural identity and follow through on commitments.
                </p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3.5">
                <Award className="w-5 h-5 text-blue-600 mb-1" />
                <h3 className="font-bold text-gray-900 mb-1">What You Get</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Verified community service hours, full training with a ready-to-run presentation deck, and pioneering recognition.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mb-3">
              <Clock className="w-4 h-4" />
              <span>Around 2&ndash;4 hours a month over a 12-month term</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="https://forms.gle/AVVqa7SGDuaEijj66"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-bold px-6 py-2.5 min-h-[44px] rounded-full text-white bg-blue-600 hover:bg-blue-700 shadow-md hover:-translate-y-0.5 transition-all"
              >
                Apply to Become an Advocate
              </a>
              <a
                href="https://docs.google.com/document/d/1fOsfIuYMayGXMyw5sO2-vIrqj6QB3n2zLrStLaNxAx0/edit?tab=t.0#heading=h.w72uzjks7txs"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-bold px-6 py-2.5 min-h-[44px] rounded-full text-blue-600 border-2 border-blue-600 hover:bg-blue-50 transition-all"
              >
                View More Details
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Share Your Experience Section - ENHANCED */}
      <section className="relative py-10 px-6 lg:px-8 sm:py-14">
        <div className="max-w-5xl mx-auto relative z-10">
          {/* Topic cards - shown immediately, no intro gate */}
          <MotionConfig reducedMotion="user">
            <StoryComposer
              onSubmitted={reloadStories}
              showBottomInfo={false}
            />
          </MotionConfig>
          <div className="mt-4 text-center">
            <RemoveMyStory onRemoved={reloadStories} />
          </div>
        </div>
      </section>

      {/* Community Story Wall Section - ENHANCED */}
      <section className="relative py-10 px-6 lg:px-8 sm:py-14">
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Admin: stories held for review */}
          {isAdmin && <PendingStoriesPanel onChanged={reloadStories} />}

          {/* Insights */}
          <StoryInsights stats={stats} />

          {/* Featured Stories */}
          {featuredStories.length > 0 &&
          <FeaturedStories
            stories={featuredStories}
            onLike={handleLike}
            likedStories={likedStories}
            isAdmin={isAdmin}
            onDelete={handleDeleteStory} />

          }

          {/* Filters and All Stories */}
           <div>
             <h2 className="text-5xl lg:text-6xl font-black text-black mb-12">
               Explore <span className="text-blue-600">Stories</span>
             </h2>
            <StorySearchFilters stories={stories} onFiltersChange={setFilteredStories} />
            <StoryFilters selectedTopic={selectedTopic} onTopicChange={setSelectedTopic} />

            {isLoading ?
            <div className="text-center py-12">
                <p className="text-black font-semibold">Loading stories...</p>
              </div> :
            allOtherStories.length > 0 ?
            <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
                {allOtherStories.slice(0, visibleCount).map((story) =>
              <StoryCard
                key={story.id}
                story={story}
                onLike={handleLike}
                isLiked={likedStories.includes(story.id)}
                isAdmin={isAdmin}
                onDelete={handleDeleteStory} />

              )}
              </div>
              {visibleCount < allOtherStories.length &&
              <div className="text-center mt-8">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + STORIES_PER_PAGE)}
                  className="inline-flex items-center gap-2 font-bold px-8 py-3 min-h-[44px] rounded-full text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-colors">
                  Load more stories
                </button>
                <p className="text-gray-600 text-sm mt-3">
                  Showing {Math.min(visibleCount, allOtherStories.length)} of {allOtherStories.length}
                </p>
              </div>
              }
              </> :
            <div className="text-center py-12 bg-white/80 rounded-2xl border border-blue-100">
              <p className="text-gray-700 font-medium">No stories have been posted yet.</p>
              <p className="text-gray-500 text-sm mt-2">Be the first to share your story with the community.</p>
            </div>
            }
          </div>


          </div>
          </section>

          </div>
        </MotionConfig>);

          }
