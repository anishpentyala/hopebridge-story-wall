import React, { useState } from 'react';
import { Copy, Check, KeyRound } from 'lucide-react';

// Displays the one-time delete code returned by submitStory. The code is kept
// only in React state: it is never written to localStorage/sessionStorage.
export default function DeleteCodeCard({ storyId, deleteToken }) {
  const [copied, setCopied] = useState('');

  if (!deleteToken) return null;

  const copy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('');
    }
  };

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-left">
      <div className="flex items-start gap-3">
        <KeyRound className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0 w-full">
          <p className="text-sm font-semibold text-amber-900">Save your delete code</p>
          <p className="mt-1 text-sm text-amber-900">
            Save this code — it&apos;s the only way to remove your story yourself. We can&apos;t recover it, and we won&apos;t show it again.
          </p>

          <dl className="mt-3 space-y-2">
            {storyId && (
              <div>
                <dt className="text-xs font-medium text-amber-800">Story ID</dt>
                <dd className="mt-0.5 flex items-center gap-2">
                  <code className="flex-1 min-w-0 break-all rounded-md bg-white border border-amber-200 px-2 py-1.5 text-xs text-gray-900">{storyId}</code>
                  <button
                    type="button"
                    onClick={() => copy('id', String(storyId))}
                    className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white hover:bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-900"
                    aria-label="Copy story ID">
                    {copied === 'id' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied === 'id' ? 'Copied' : 'Copy'}
                  </button>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-medium text-amber-800">Delete code</dt>
              <dd className="mt-0.5 flex items-center gap-2">
                <code className="flex-1 min-w-0 break-all rounded-md bg-white border border-amber-200 px-2 py-1.5 text-xs text-gray-900">{deleteToken}</code>
                <button
                  type="button"
                  onClick={() => copy('code', deleteToken)}
                  className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white hover:bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-900"
                  aria-label="Copy delete code">
                  {copied === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === 'code' ? 'Copied' : 'Copy'}
                </button>
              </dd>
            </div>
          </dl>
          <p className="sr-only" role="status" aria-live="polite">{copied ? 'Copied to clipboard' : ''}</p>
        </div>
      </div>
    </div>
  );
}
