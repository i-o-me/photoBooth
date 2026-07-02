const SHOT_OPTIONS = [3, 4, 6];

export default function ShotSelector({ onSelect, selectedLayout, onBack }) {
  const availableShots = selectedLayout ? selectedLayout.supportedShots : SHOT_OPTIONS;

  return (
    <div className="app-shell flex items-center justify-center p-6 overflow-hidden">
      <div className="glow-orb w-[500px] h-[500px] bg-indigo-500/20 top-0 left-1/2 -translate-x-1/2" />

      <div className="relative z-10 w-full max-w-3xl app-panel-strong rounded-[2.5rem] px-6 py-12 sm:px-16 sm:py-16 flex flex-col items-center text-center animate-fade-scale-in">
        <p className="app-eyebrow mb-4">Step 2</p>
        <h2 className="app-heading text-4xl sm:text-5xl text-gradient mb-4">
          How Many Shots?
        </h2>
        <p className="app-copy text-base mb-12 max-w-md">
          Choose the number of photos for your strip. Don't worry, you can retake any shot after capturing.
        </p>

        <div className={`grid gap-4 sm:gap-6 w-full ${availableShots.length === 1 ? 'grid-cols-1 max-w-[200px]' : availableShots.length === 2 ? 'grid-cols-2 max-w-[400px]' : 'grid-cols-3 max-w-[600px]'}`}>
          {availableShots.map((count) => (
            <button
              key={count}
              id={`shots-${count}`}
              onClick={() => onSelect(count)}
              className="group app-choice-card flex flex-col items-center gap-5 py-10 px-6 rounded-[1.75rem] cursor-pointer"
            >
              {/* Visual representation of shots */}
              <div className="flex flex-col gap-1.5">
                {Array.from({ length: count }).map((_, i) => (
                  <div
                    key={i}
                    className="w-10 h-2 rounded-full bg-slate-600/50 group-hover:bg-indigo-300 transition-colors duration-300"
                  />
                ))}
              </div>
              <div className="flex flex-col items-center">
                <span className="text-4xl font-bold text-white mb-1 group-hover:text-indigo-200 transition-colors">{count}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">shots</span>
              </div>
            </button>
          ))}
        </div>

        {onBack && (
          <button
            onClick={onBack}
            className="mt-12 text-xs text-slate-400 hover:text-indigo-300 uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Layout
          </button>
        )}
      </div>
    </div>
  );
}
