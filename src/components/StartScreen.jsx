export default function StartScreen({ onStart }) {
  return (
    <div className="app-shell flex items-center justify-center px-6 py-16 overflow-hidden">
      <div className="absolute inset-x-0 top-0 mx-auto h-[36rem] w-[36rem] rounded-full bg-sky-500/10 blur-3xl animate-float-up" />

      <div className="relative z-10 w-full max-w-3xl app-panel-strong rounded-[2.5rem] px-10 py-12 sm:px-20 sm:py-20 text-center">
        <div className="mx-auto mb-10 flex h-24 w-24 items-center justify-center rounded-[1.5rem] border border-sky-400/25 bg-sky-400/10 shadow-lg shadow-sky-500/10 p-3">
          <img src="/favicon.svg" alt="Camera logo" className="h-full w-full object-contain" />
        </div>

        <p className="app-eyebrow mb-6">Photo Booth</p>
        <h1 className="app-heading text-4xl sm:text-6xl font-semibold text-white mb-7">
          Capture Studio
        </h1>

        <p className="app-copy text-base sm:text-lg mb-10 max-w-xl mx-auto">
          Snap. Strip. Done.
        </p>

        <div className="mb-12 flex flex-wrap items-center justify-center gap-3">
          <span className="app-pill">Your Booth, Your Browser</span>
        </div>

        <button
          id="start-booth-btn"
          onClick={onStart}
          className="app-button-primary group w-full sm:w-auto min-w-[15rem]"
        >
          <span>Start Session</span>
          <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
