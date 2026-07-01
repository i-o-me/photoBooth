import { PATTERNS, CUSTOM_FRAMES } from '../assets/patterns';

export default function PatternSelector({ selectedPattern, onSelect }) {
  return (
    <div className="w-full flex flex-col gap-6">
      <div>
        <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Backgrounds</h3>
        <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
          {PATTERNS.map((pattern) => {
            const isSelected = selectedPattern === pattern.id;
            
            let backgroundStyle = {};
            if (pattern.type === 'color') backgroundStyle.backgroundColor = pattern.value;
            else if (pattern.type === 'gradient') backgroundStyle.backgroundImage = `linear-gradient(135deg, ${pattern.value[0]}, ${pattern.value[1]})`;
            else if (pattern.type === 'pattern') backgroundStyle.backgroundColor = '#fbcfe8';

            return (
              <button
                key={pattern.id}
                onClick={() => onSelect(pattern.id)}
                className={`w-10 h-10 rounded-full border-2 transition-transform ${
                  isSelected ? 'border-sky-300 scale-110 shadow-md shadow-sky-950/30' : 'border-transparent hover:scale-105'
                }`}
                style={backgroundStyle}
                title={pattern.name}
              >
                {pattern.type === 'pattern' && <span className="text-[10px] text-white font-semibold block bg-black/20 h-full w-full rounded-full leading-[36px]">Pat</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Image Frames</h3>
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 max-h-48 overflow-y-auto pr-2 pb-2">
          {CUSTOM_FRAMES.map((pattern) => {
            const isSelected = selectedPattern === pattern.id;

            return (
              <button
                key={pattern.id}
                onClick={() => onSelect(pattern.id)}
                className={`aspect-[2/3] w-full rounded-xl border-2 transition-transform overflow-hidden relative bg-slate-900 ${
                  isSelected ? 'border-sky-300 scale-105 shadow-md shadow-sky-950/30 z-10' : 'border-transparent hover:scale-105 hover:border-sky-300/50'
                }`}
                title={pattern.name}
              >
                <img src={pattern.value} alt={pattern.name} className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
