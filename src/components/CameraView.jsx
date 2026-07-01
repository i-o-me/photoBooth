import { forwardRef } from 'react';

const CameraView = forwardRef(function CameraView(
  { filterValue, mirror = true, hasMultipleCameras, onFlip, onToggleMirror, flashEnabled, onToggleFlash, status, error, onRetry },
  ref
) {
  if (status === 'error') {
    return (
      <div className="relative w-full aspect-[4/3] app-panel rounded-[1.5rem] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 mb-4 rounded-2xl border border-slate-700/70 flex items-center justify-center bg-slate-950/60">
          <span className="text-xl text-slate-300">
            {error === 'permission' ? '🔒' : '📷'}
          </span>
        </div>

        <h3 className="text-base font-semibold text-white mb-2 tracking-[0.22em] uppercase">
          {error === 'permission'
            ? 'Access Denied'
            : error === 'not-found'
            ? 'Camera Not Found'
            : 'Error'}
        </h3>

        <p className="app-copy text-sm mb-6 max-w-xs">
          {error === 'permission'
            ? "Please allow camera permission in your browser settings to continue."
            : error === 'not-found'
            ? "Please connect a camera and try again."
            : "An unexpected error occurred while accessing your camera."}
        </p>

        <button
          id="camera-retry-btn"
          onClick={onRetry}
          className="app-button-secondary"
        >
          Retry
        </button>
      </div>
    );
  }

  const filterStyle =
    filterValue && filterValue !== 'none' ? { filter: filterValue } : {};

  return (
    <div className="relative w-full app-frame rounded-[1.5rem] overflow-hidden">
      <video
        ref={ref}
        autoPlay
        playsInline
        muted
        className="w-full aspect-[4/3] object-cover block"
        style={{
          ...filterStyle,
          transform: mirror ? 'scaleX(-1)' : 'none',
        }}
      />

      <div className="absolute top-4 right-4 flex gap-2">
        {hasMultipleCameras && (
          <button
            id="flip-camera-btn"
            onClick={onFlip}
            className="w-10 h-10 rounded-2xl bg-slate-950/75 backdrop-blur text-white flex items-center justify-center border border-slate-700/70 transition-colors cursor-pointer hover:border-sky-300/50 hover:bg-slate-900/85"
            title="Flip Camera"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        )}
        <button
          id="mirror-toggle-btn"
          onClick={onToggleMirror}
          className="w-10 h-10 rounded-2xl bg-slate-950/75 backdrop-blur text-white flex items-center justify-center border border-slate-700/70 transition-colors cursor-pointer hover:border-sky-300/50 hover:bg-slate-900/85"
          title={mirror ? 'Mirrored preview on' : 'Mirrored preview off'}
          aria-label={mirror ? 'Mirrored preview on' : 'Mirrored preview off'}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2m8-14h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2m-6 0h4M9 7l-3 5 3 5m6-10 3 5-3 5" />
          </svg>
        </button>
      </div>

      {/* Loading state */}
      {status === 'requesting' && (
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-6 h-6 border-2 border-slate-700 border-t-sky-300 rounded-full animate-spin" />
            <p className="text-slate-300 text-xs tracking-[0.26em] uppercase">Initializing...</p>
          </div>
        </div>
      )}
    </div>
  );
});

export default CameraView;
