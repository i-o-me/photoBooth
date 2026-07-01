import { useEffect, useRef, useState } from 'react';
import { FRAMES } from '../assets/frames/frameGenerators';

export default function FrameSelector({ selectedFrame, onSelect }) {
  const [thumbnails, setThumbnails] = useState({});
  const generated = useRef(false);

  useEffect(() => {
    if (generated.current) return;
    generated.current = true;

    const thumbs = {};
    // Use a tall-ish aspect ratio matching a 3-shot strip (1:3)
    const thumbW = 48;
    const thumbH = 72;

    for (const frame of FRAMES) {
      if (frame.generate) {
        const canvas = frame.generate(thumbW, thumbH);
        thumbs[frame.id] = canvas.toDataURL('image/png');
      }
    }

    setThumbnails(thumbs);
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-[0.26em]">
          Border
        </label>
        <span className="text-xs text-slate-400 font-mono">02</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {FRAMES.map((frame) => {
          const isSelected = selectedFrame === frame.id;
          return (
            <button
              key={frame.id}
              id={`frame-${frame.id}`}
              onClick={() => onSelect(frame.id)}
              className={`
                flex flex-col items-center gap-2 p-2.5 rounded-[1rem] transition-all duration-200 cursor-pointer border
                ${
                  isSelected
                    ? 'bg-slate-900 border-sky-300/80 shadow-lg shadow-sky-950/20'
                    : 'bg-slate-950/40 border-slate-700 hover:border-sky-300/50'
                }
              `}
            >
              <div className="w-12 h-[72px] bg-slate-900 flex items-center justify-center relative border border-slate-700/50 rounded-lg overflow-hidden">
                {frame.id === 'none' ? (
                  <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                ) : thumbnails[frame.id] ? (
                  <img
                    src={thumbnails[frame.id]}
                    alt={frame.name}
                    className="w-full h-full object-contain"
                  />
                ) : null}
              </div>
              <span
                className={`text-[9px] font-medium uppercase tracking-wider leading-tight ${
                  isSelected ? 'text-white' : 'text-slate-400'
                }`}
              >
                {frame.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
