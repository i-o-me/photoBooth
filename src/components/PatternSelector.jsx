import { useRef } from 'react';
import { PATTERNS, CUSTOM_FRAMES } from '../assets/patterns';

export default function PatternSelector({
  selectedPattern, onSelect, customColor, onCustomColor,
  selectedImageFrame, onSelectImageFrame
}) {
  const colorInputRef = useRef(null);

  return (
    <div className="w-full flex flex-col gap-6">
      <div>
        <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Background</h3>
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
                className={`w-10 h-10 rounded-full border-2 transition-transform cursor-pointer ${
                  isSelected ? 'border-sky-300 scale-110 shadow-md shadow-sky-950/30' : 'border-transparent hover:scale-105'
                }`}
                style={backgroundStyle}
                title={pattern.name}
              >
                {pattern.type === 'pattern' && <span className="text-[10px] text-white font-semibold block bg-black/20 h-full w-full rounded-full leading-[36px]">Pat</span>}
              </button>
            );
          })}

          {/* Custom color picker swatch */}
          <button
            onClick={() => colorInputRef.current?.click()}
            className={`w-10 h-10 rounded-full border-2 transition-transform relative overflow-hidden cursor-pointer ${
              selectedPattern === 'custom-color' ? 'border-sky-300 scale-110 shadow-md shadow-sky-950/30' : 'border-transparent hover:scale-105 border-slate-600'
            }`}
            style={{ background: customColor || 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }}
            title="Custom color"
          >
            {!customColor && (
              <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold drop-shadow">+</span>
            )}
          </button>
          <input
            ref={colorInputRef}
            type="color"
            value={customColor || '#ffffff'}
            className="sr-only"
            onChange={(e) => {
              onCustomColor(e.target.value);
              onSelect('custom-color');
            }}
          />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Image Frames</h3>
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 max-h-48 overflow-y-auto pr-2 pb-2">
          <button
            onClick={() => onSelectImageFrame('none')}
            className={`aspect-[2/3] w-full rounded-xl border-2 transition-transform overflow-hidden relative bg-slate-900 cursor-pointer flex items-center justify-center text-xs text-slate-400 font-semibold uppercase tracking-wider ${
              selectedImageFrame === 'none' ? 'border-sky-300 scale-105 shadow-md shadow-sky-950/30 z-10' : 'border-transparent hover:scale-105 hover:border-sky-300/50'
            }`}
          >
            None
          </button>
          {CUSTOM_FRAMES.map((frame) => {
            const isSelected = selectedImageFrame === frame.id;

            return (
              <button
                key={frame.id}
                onClick={() => onSelectImageFrame(frame.id)}
                className={`aspect-[2/3] w-full rounded-xl border-2 transition-transform overflow-hidden relative bg-slate-900 cursor-pointer ${
                  isSelected ? 'border-sky-300 scale-105 shadow-md shadow-sky-950/30 z-10' : 'border-transparent hover:scale-105 hover:border-sky-300/50'
                }`}
                title={frame.name}
              >
                <img src={frame.value} alt={frame.name} className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
