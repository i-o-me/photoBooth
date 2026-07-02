import { useCallback, useState } from 'react';

function downloadUrl(dataUrl, filename) {
  try {
    if (dataUrl.startsWith('blob:') || !dataUrl.includes(',')) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const parts = dataUrl.split(',');
    const header = parts[0];
    const base64Data = parts[1];
    const mimeMatch = header.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const binary = atob(base64Data);
    const array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
    const blob = new Blob([array], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch (error) {
    console.error('Download failed:', error);
    alert('Failed to download image. Please try again.');
  }
}

function printUrl(dataUrl) {
  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <html>
        <head>
          <style>
            @page { margin: 0; size: auto; }
            body { margin: 0; display: flex; justify-content: center; align-items: center; height: 100vh; background: #fff; }
            img { max-width: 100%; max-height: 100vh; object-fit: contain; }
          </style>
        </head>
        <body><img src="${dataUrl}" onload="window.print(); setTimeout(() => window.parent.document.body.removeChild(window.frameElement), 1000);" /></body>
      </html>
    `);
    doc.close();
  } catch (error) {
    console.error('Print failed:', error);
    alert('Failed to print image.');
  }
}

export { downloadUrl, printUrl };

export default function DownloadButton({ compositeUrl, onRetake, onGenerateHD, isHDLoading }) {
  const [showSizes, setShowSizes] = useState(false);

  const handleDownload = useCallback(() => {
    if (!compositeUrl) return;
    downloadUrl(compositeUrl, `photobooth-${Date.now()}.png`);
    setShowSizes(false);
  }, [compositeUrl]);

  const handleHD = useCallback(async () => {
    if (!onGenerateHD) return;
    setShowSizes(false);
    await onGenerateHD();
  }, [onGenerateHD]);

  return (
    <div className="flex flex-col gap-3 w-full max-w-md">
      <div className="flex gap-3">
        {/* Download with size picker */}
        <div className="relative flex-1">
          <button
            id="download-btn"
            onClick={handleDownload}
            disabled={!compositeUrl}
            className="app-button-primary w-full justify-between"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Save
            <button
              onClick={(e) => { e.stopPropagation(); setShowSizes(p => !p); }}
              className="ml-auto pl-2 border-l border-white/20 flex items-center cursor-pointer"
              title="More size options"
            >
              <svg className={`w-3.5 h-3.5 transition-transform ${showSizes ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </button>

          {showSizes && (
            <div className="absolute bottom-full mb-2 left-0 right-0 bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-xl z-20 animate-in fade-in slide-in-from-bottom-2 duration-150">
              <button
                onClick={handleDownload}
                className="w-full px-4 py-3 text-sm text-left hover:bg-slate-800 transition-colors text-slate-200 flex items-center gap-3 cursor-pointer"
              >
                <span className="text-xs font-bold text-sky-300 uppercase tracking-wider w-12">Std</span>
                <span>Standard — 1×</span>
              </button>
              <div className="border-t border-slate-800" />
              <button
                onClick={handleHD}
                disabled={isHDLoading}
                className="w-full px-4 py-3 text-sm text-left hover:bg-slate-800 transition-colors text-slate-200 flex items-center gap-3 cursor-pointer disabled:opacity-60"
              >
                {isHDLoading ? (
                  <span className="w-4 h-4 border-2 border-slate-600 border-t-sky-300 rounded-full animate-spin" />
                ) : (
                  <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider w-12">HD</span>
                )}
                <span>{isHDLoading ? 'Generating HD…' : 'High-Res — 2×'}</span>
              </button>
            </div>
          )}
        </div>

        <button
          id="print-btn"
          onClick={() => printUrl(compositeUrl)}
          className="app-button-secondary px-4"
          title="Print Strip"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
        </button>

        <button
          id="retake-btn"
          onClick={onRetake}
          className="app-button-secondary"
          style={{ minWidth: '80px' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Retry
        </button>
      </div>
    </div>
  );
}
