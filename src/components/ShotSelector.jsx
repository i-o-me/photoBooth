const SHOT_OPTIONS = [3, 4, 6];

export default function ShotSelector({ onSelect, selectedLayout, onBack }) {
  const availableShots = selectedLayout ? selectedLayout.supportedShots : SHOT_OPTIONS;

  return (
    <div className="app-shell flex items-center justify-center p-6 overflow-hidden">
      <div className="absolute inset-x-0 top-16 mx-auto h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-2xl app-panel-strong rounded-[2rem] px-6 py-8 sm:px-10 sm:py-12 flex flex-col items-center text-center">
        <div className="w-12 h-12 mb-5 rounded-2xl border border-sky-400/20 bg-sky-400/10 flex items-center justify-center">
          <svg className="w-5 h-5 text-sky-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2z" />
          </svg>
        </div>

        <p className="app-eyebrow mb-3">Session setup</p>
        <h2 className="app-heading text-3xl sm:text-4xl font-semibold text-white mb-3">
          How Many Shots?
        </h2>
        <p className="app-copy text-sm mb-8 max-w-md">
          Choose the number of photos for your strip. You can retake any shot after.
        </p>

        <div className={`grid gap-4 w-full max-w-md ${availableShots.length === 1 ? 'grid-cols-1 max-w-[120px]' : availableShots.length === 2 ? 'grid-cols-2 max-w-[240px]' : 'grid-cols-3'}`}>
          {availableShots.map((count) => (
            <button
              key={count}
              id={`shots-${count}`}
              onClick={() => onSelect(count)}
              className="group relative flex flex-col items-center gap-3 py-8 px-4 rounded-[1.5rem] app-choice-card transition-all duration-200 cursor-pointer"
            >
              {/* Visual representation of shots */}
              <div className="flex flex-col gap-1">
                {Array.from({ length: count }).map((_, i) => (
                  <div
                    key={i}
                    className="w-8 h-1.5 rounded-full bg-slate-500 group-hover:bg-sky-200 transition-colors duration-200"
                  />
                ))}
              </div>
              <span className="text-2xl font-semibold text-white">{count}</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-[0.35em] font-semibold">shots</span>
            </button>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 w-full">
          <div className="pt-6 app-stat w-full flex justify-center">
            <span className="text-xs">Select to continue</span>
          </div>
          {onBack && (
            <button
              onClick={onBack}
              className="mt-4 text-xs text-slate-300 hover:text-white uppercase tracking-[0.26em] font-semibold transition-colors cursor-pointer"
            >
              Back to Layout
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
