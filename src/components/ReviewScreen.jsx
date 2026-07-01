export default function ReviewScreen({ photos, mirror = true, onRetake, onConfirm, isRetaking, retakingIndex, onToggleMirror }) {
  return (
    <div className="app-shell w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <div className="w-full max-w-4xl flex flex-col gap-6 app-panel-strong rounded-[2rem] p-5 sm:p-7">
        {/* Header */}
        <div className="flex justify-between items-center border-b app-divider pb-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
              <span className="w-2 h-2 bg-sky-300 rounded-full"></span>
              Review Shots
            </h1>
            <button
              onClick={onToggleMirror}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] transition-colors cursor-pointer ${mirror ? 'border-sky-300/50 bg-sky-300/10 text-sky-100' : 'border-slate-700/70 bg-slate-950/45 text-slate-300 hover:border-slate-500/80 hover:text-white'}`}
              aria-pressed={mirror}
              title={mirror ? 'Disable mirror preview' : 'Enable mirror preview'}
            >
              <span className={`h-2 w-2 rounded-full ${mirror ? 'bg-sky-300' : 'bg-slate-500'}`} />
              Mirror {mirror ? 'On' : 'Off'}
            </button>
          </div>
          <span className="text-xs text-slate-400 uppercase tracking-[0.26em] font-semibold">
            {photos.length} photos
          </span>
        </div>

        <p className="app-copy text-sm -mt-2">
          Click any photo to retake it. When you're happy, continue to edit.
        </p>

        {/* Photo grid */}
        <div className={`grid gap-3 ${
          photos.length <= 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-3'
        }`}>
          {photos.map((photo, index) => (
            <button
              key={index}
              id={`review-photo-${index}`}
              onClick={() => onRetake(index)}
              disabled={isRetaking}
              className={`group relative aspect-[4/3] overflow-hidden rounded-[1.2rem] border transition-all duration-200 cursor-pointer ${
                isRetaking && retakingIndex === index
                  ? 'border-rose-400/70 opacity-60'
                  : 'border-slate-700/80 hover:border-sky-300/60'
              }`}
            >
              <img
                src={photo}
                alt={`Shot ${index + 1}`}
                className="w-full h-full object-cover"
                style={{ transform: mirror ? 'scaleX(-1)' : 'none' }}
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/60 transition-colors flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center gap-1">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span className="text-[10px] text-slate-200 uppercase tracking-[0.26em] font-semibold">Retake</span>
                </div>
              </div>
              {/* Shot number */}
              <span className="absolute top-2 left-2 text-[10px] text-slate-200 bg-slate-950/70 px-1.5 py-0.5 rounded-full font-mono">
                {String(index + 1).padStart(2, '0')}
              </span>
            </button>
          ))}
        </div>

        {/* Confirm button */}
        <button
          id="confirm-photos-btn"
          onClick={onConfirm}
          disabled={isRetaking}
          className="app-button-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>Continue to Edit</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
