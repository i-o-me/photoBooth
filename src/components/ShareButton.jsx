import { useCallback, useState } from 'react';

export default function ShareButton({ compositeUrl }) {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const canShare = typeof navigator !== 'undefined' && !!navigator.share && !!navigator.canShare;

  const handleShare = useCallback(async () => {
    if (!compositeUrl) return;
    setSharing(true);
    try {
      // Convert data URL → Blob → File for Web Share API
      const res = await fetch(compositeUrl);
      const blob = await res.blob();
      const file = new File([blob], `photobooth-${Date.now()}.png`, { type: 'image/png' });

      if (canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'My Photo Strip 📸',
          text: 'Check out my photo booth strip!',
          files: [file],
        });
      } else {
        // Fallback: copy link (won't be super meaningful but graceful)
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        // Try clipboard fallback
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } catch {
          console.warn('Share failed:', e);
        }
      }
    } finally {
      setSharing(false);
    }
  }, [compositeUrl, canShare]);

  return (
    <button
      id="share-btn"
      onClick={handleShare}
      disabled={sharing || !compositeUrl}
      className="app-button-secondary flex-1"
    >
      {sharing ? (
        <span className="w-4 h-4 border-2 border-slate-500 border-t-sky-300 rounded-full animate-spin" />
      ) : copied ? (
        <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
          />
        </svg>
      )}
      {copied ? 'Link Copied!' : 'Share'}
    </button>
  );
}
