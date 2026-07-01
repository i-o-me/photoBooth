import { useCallback } from 'react';

export default function DownloadButton({ compositeUrl, onRetake }) {
  const handleDownload = useCallback(() => {
    if (!compositeUrl) return;

    try {
      // 1. Synchronously convert data URL to a Blob
      const parts = compositeUrl.split(',');
      const header = parts[0];
      const base64Data = parts[1];
      
      const mimeMatch = header.match(/:(.*?);/);
      const mime = mimeMatch ? mimeMatch[1] : 'image/png';
      
      const binary = atob(base64Data);
      const array = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        array[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([array], { type: mime });

      // 2. Create a short Blob URL and download it 
      // (Bypasses the 2MB data-URL href limit and doesn't require strict async user activation)
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `photobooth-${Date.now()}.png`;
      a.style.display = 'none';
      document.body.appendChild(a);
      
      a.click();
      
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download image. Please try again.');
    }
  }, [compositeUrl]);

  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
      <button
        id="download-btn"
        onClick={handleDownload}
        className="app-button-primary flex-1"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Save
      </button>

      <button
        id="retake-btn"
        onClick={onRetake}
        className="app-button-secondary flex-1"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Retry
      </button>
    </div>
  );
}
