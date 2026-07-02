export default function StartScreen({ onStart }) {
  return (
    <div className="app-shell flex items-center justify-center px-6 py-12 overflow-hidden">
      {/* Background ambient orbs */}
      <div className="glow-orb w-[600px] h-[600px] bg-indigo-500/20 top-[-100px] left-[-100px] animate-float-up" />
      <div className="glow-orb w-[500px] h-[500px] bg-pink-500/15 bottom-[-100px] right-[-100px]" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 w-full max-w-4xl flex flex-col md:flex-row items-center gap-12 app-panel-strong rounded-[2.5rem] p-10 sm:p-16 animate-fade-scale-in">
        
        <div className="flex-1 flex flex-col items-start text-left">
          <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 shadow-[0_0_40px_rgba(99,102,241,0.2)] p-3 backdrop-blur-md">
            <svg className="h-10 w-10 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>

          <p className="app-eyebrow mb-4">Web-Based Photo Booth</p>
          <h1 className="app-heading text-5xl sm:text-6xl text-gradient mb-6">
            Capture Studio
          </h1>

          <p className="app-copy text-lg mb-10 max-w-md">
            Create professional, customizable photo strips right in your browser. Complete with custom layouts, stickers, filters, and high-res exports.
          </p>

          <div className="flex flex-wrap items-center gap-4 w-full">
            <button
              id="start-booth-btn"
              onClick={onStart}
              className="app-button-primary group w-full sm:w-auto min-w-[16rem]"
            >
              <span>Launch Booth</span>
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
            <span className="app-pill">Free & No Install</span>
          </div>
        </div>

        {/* Hero Visual Column */}
        <div className="flex-1 hidden md:flex items-center justify-center relative w-full aspect-square max-w-[400px]">
           {/* Abstract photostrip visualization */}
           <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-pink-500/10 rounded-3xl border border-white/5 transform rotate-3 scale-95 opacity-50"></div>
           <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/30 to-purple-500/20 rounded-3xl border border-white/10 transform -rotate-2 scale-[0.98] opacity-70"></div>
           <div className="relative w-[70%] h-[110%] bg-white/5 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col p-4 gap-3 transform -rotate-3 overflow-hidden animate-float-up">
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/20 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl"></div>
              
              {[
                "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=400&q=80",
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
                "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80"
              ].map((src, i) => (
                <div key={i} className="flex-1 w-full bg-slate-900 rounded-lg border border-white/5 overflow-hidden relative">
                   <img src={src} alt={`Sample ${i+1}`} className="w-full h-full object-cover opacity-90 transition-opacity hover:opacity-100" />
                   <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/20 to-transparent mix-blend-overlay pointer-events-none"></div>
                </div>
              ))}
           </div>
        </div>

      </div>
    </div>
  );
}
