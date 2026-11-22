import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import { deleteOwnStory } from '@/lib/localStories';

// Lets a submitter remove their own story using the story ID and the one-time
// delete code that was shown when they submitted it.
export default function RemoveMyStory({ onRemoved }) {
  const [open, setOpen] = useState(false);
  const [storyId, setStoryId] = useState('');
  const [deleteToken, setDeleteToken] = useState('');
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenChange = (next) => {
    setOpen(next);
    if (!next) {
      setStoryId('');
      setDeleteToken('');
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!storyId.trim() || !deleteToken.trim()) {
      setError('Please enter both your story ID and delete code.');
      return;
    }
    setIsDeleting(true);
    setError('');
    try {
      await deleteOwnStory({ storyId, deleteToken });
      toast({ title: 'Story removed', description: 'Your story and its comments and likes were deleted.' });
      handleOpenChange(false);
      await onRemoved?.();
    } catch (err) {
      setError(err?.message || "We couldn't remove that story. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-sm text-gray-600 underline underline-offset-2 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded">
          Remove my story
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Remove my story</DialogTitle>
          <DialogDescription>
            Enter the story ID and delete code shown when you shared your story. Removing it also deletes its comments and likes. This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="remove-story-id" className="block text-sm font-medium text-gray-900 mb-1">Story ID</label>
            <Input
              id="remove-story-id"
              value={storyId}
              onChange={(e) => { setStoryId(e.target.value); setError(''); }}
              autoComplete="off"
              spellCheck={false}
              maxLength={100}
              className="text-gray-900 bg-white" />
          </div>
          <div>
            <label htmlFor="remove-story-code" className="block text-sm font-medium text-gray-900 mb-1">Delete code</label>
            <Input
              id="remove-story-code"
              value={deleteToken}
              onChange={(e) => { setDeleteToken(e.target.value); setError(''); }}
              autoComplete="off"
              spellCheck={false}
              maxLength={200}
              className="text-gray-900 bg-white" />
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-600">{error}</p>
          )}
          <p className="text-xs text-gray-600">
            Lost your code? We can&apos;t recover it, but you can contact us and we&apos;ll help.
          </p>
          <Button
            type="submit"
            disabled={isDeleting}
            className="w-full bg-red-600 hover:bg-red-700 text-white rounded-full">
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Removing...
              </>
            ) : 'Remove story'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
