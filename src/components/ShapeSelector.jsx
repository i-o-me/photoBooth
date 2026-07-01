import { SHAPES } from '../assets/shapes';

export default function ShapeSelector({ selectedShape, onSelect }) {
  return (
    <div className="w-full mt-4">
      <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Photo Shape</h3>
      <div className="flex gap-4">
        {SHAPES.map((shape) => {
          const isSelected = selectedShape === shape.id;
          return (
            <button
              key={shape.id}
              onClick={() => onSelect(shape.id)}
              className={`w-14 h-14 flex flex-col items-center justify-center gap-1 bg-slate-950/45 transition-all rounded-2xl border ${
                isSelected ? 'border-sky-300 bg-slate-900 shadow-lg shadow-sky-950/20' : 'border-slate-700 hover:border-sky-300/50'
              }`}
              title={shape.name}
            >
              <svg className={`w-6 h-6 ${isSelected ? 'text-sky-200' : 'text-slate-400'}`} fill="currentColor" viewBox="0 0 24 24">
                <path d={shape.icon} />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
