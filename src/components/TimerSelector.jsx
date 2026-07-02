const TIMER_OPTIONS = [
  { value: 3, label: '3s', desc: 'Quick' },
  { value: 5, label: '5s', desc: 'Standard' },
  { value: 10, label: '10s', desc: 'Relaxed' },
];

export default function TimerSelector({ value, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-[0.22em]">Countdown Timer</h3>
      <div className="flex gap-2">
        {TIMER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex-1 py-2.5 px-3 rounded-2xl text-sm font-bold transition-all border ${
              value === opt.value
                ? 'bg-sky-300/15 border-sky-300/60 text-sky-200 shadow-sm shadow-sky-500/20'
                : 'border-slate-700/60 text-slate-400 hover:border-slate-500 hover:text-slate-200 bg-slate-950/30'
            }`}
          >
            <span className="block text-base leading-none mb-0.5">{opt.label}</span>
            <span className="block text-[10px] uppercase tracking-widest opacity-70">{opt.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
