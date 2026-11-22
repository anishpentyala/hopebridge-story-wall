import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { reportContent } from '@/lib/localStories';

// Small, unobtrusive "Report" action for a story or comment. Asks to confirm
// inline, then confirms with a toast.
export default function ReportButton({ contentType, contentId, className = '' }) {
  const [confirming, setConfirming] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [reported, setReported] = useState(false);

  const label = contentType === 'comment' ? 'comment' : 'story';

  const send = async () => {
    setIsSending(true);
    try {
      await reportContent({ contentType, contentId });
      setReported(true);
      toast({ title: 'Report sent', description: 'Thanks for letting us know. A moderator will take a look.' });
    } catch (err) {
      toast({
        title: "Couldn't send report",
        description: err?.message || 'Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsSending(false);
      setConfirming(false);
    }
  };

  if (reported) {
    return <span className={`text-xs text-gray-500 ${className}`}>Reported</span>;
  }

  if (confirming) {
    return (
      <span className={`inline-flex items-center gap-2 text-xs text-gray-700 ${className}`} role="group" aria-label={`Confirm report ${label}`}>
        Report this {label}?
        <button
          type="button"
          onClick={send}
          disabled={isSending}
          className="font-semibold text-red-600 hover:underline disabled:opacity-50">
          {isSending ? 'Sending...' : 'Yes'}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={isSending}
          className="font-semibold text-gray-600 hover:underline">
          Cancel
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className={`inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition-colors ${className}`}
      aria-label={`Report this ${label}`}>
      <Flag className="w-3 h-3" aria-hidden="true" />
      Report
    </button>
  );
}
