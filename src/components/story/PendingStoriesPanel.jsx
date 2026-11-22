import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import StoryCard from './StoryCard';
import { adminListPendingStories, adminApproveStory, adminDeleteStory } from '@/lib/localStories';
import { toast } from '@/components/ui/use-toast';

// Admin-only list of stories held for human review. The UI gating is cosmetic:
// the server verifies the admin token on every call.
export default function PendingStoriesPanel({ onChanged }) {
  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setStories(await adminListPendingStories());
    } catch (err) {
      setError(err?.message || 'Failed to load pending stories.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (storyId) => {
    try {
      await adminApproveStory(storyId);
      setStories((prev) => prev.filter((s) => s.id !== storyId));
      toast({ title: 'Story approved', description: 'It is now visible on the Story Wall.' });
      await onChanged?.();
    } catch (err) {
      toast({ title: "Couldn't approve story", description: err?.message, variant: 'destructive' });
    }
  };

  const handleDelete = async (storyId) => {
    try {
      await adminDeleteStory(storyId);
      setStories((prev) => prev.filter((s) => s.id !== storyId));
      toast({ title: 'Story deleted' });
    } catch (err) {
      toast({ title: "Couldn't delete story", description: err?.message, variant: 'destructive' });
    }
  };

  return (
    <section className="mb-12 rounded-2xl border-2 border-amber-300 bg-amber-50/80 p-5 sm:p-6" aria-label="Stories pending review">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900">
          Pending review{!isLoading && !error ? ` (${stories.length})` : ''}
        </h2>
        <button
          type="button"
          onClick={load}
          disabled={isLoading}
          className="text-sm font-semibold text-blue-700 hover:underline disabled:opacity-50">
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-gray-600 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading pending stories...
        </div>
      ) : error ? (
        <p role="alert" className="text-sm text-red-600">{error}</p>
      ) : stories.length === 0 ? (
        <p className="text-sm text-gray-600">No stories are waiting for review.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {stories.map((story) => (
            <StoryCard
              key={story.id}
              story={{ ...story, status: 'pending_review' }}
              isAdmin
              onApprove={handleApprove}
              onDelete={handleDelete} />
          ))}
        </div>
      )}
    </section>
  );
}
