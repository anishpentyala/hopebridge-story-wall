import React from 'react';
import { Heart, Phone, MessageSquare } from 'lucide-react';

// Shown when the server replies with `crisis_support: true`. The server's own
// supportive message is displayed as plain text (never as HTML).
export default function CrisisSupportCard({ message, compact = false }) {
  return (
    <div
      role="alert"
      className={`rounded-xl border-2 border-rose-300 bg-rose-50 text-left ${compact ? 'p-3' : 'p-5'}`}>
      <div className="flex items-start gap-3">
        <Heart className={`text-rose-600 flex-shrink-0 mt-0.5 ${compact ? 'w-4 h-4' : 'w-5 h-5'}`} aria-hidden="true" />
        <div className="min-w-0">
          <p className={`font-semibold text-rose-900 ${compact ? 'text-sm' : 'text-base'}`}>
            You&apos;re not alone, and support is available right now.
          </p>
          {message && (
            <p className={`mt-1.5 text-rose-900 whitespace-pre-wrap break-words ${compact ? 'text-xs' : 'text-sm'}`}>{message}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href="tel:988"
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-4 py-2 transition-colors">
              <Phone className="w-4 h-4" aria-hidden="true" />
              Call or text 988
            </a>
            <a
              href="sms:741741?body=HOME"
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-white hover:bg-rose-100 text-rose-800 text-sm font-semibold px-4 py-2 transition-colors">
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              Text HOME to 741741
            </a>
          </div>
          <p className="mt-2 text-xs text-rose-800">
            If you or someone else is in immediate danger, call 911.
          </p>
        </div>
      </div>
    </div>
  );
}
