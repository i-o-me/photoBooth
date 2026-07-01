import { LAYOUTS } from '../assets/layouts';

// Icon components for each layout type
function StripIcon({ active }) {
  return (
    <svg width="28" height="40" viewBox="0 0 28 40" fill="none">
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x="4" y={3 + i * 9}
          width="20" height="7"
          rx="1"
          fill={active ? '#fafafa' : '#52525b'}
        />
      ))}
    </svg>
  );
}

function GridIcon({ active, cols = 2 }) {
  const rects = cols === 2
    ? [[2,2,11,14],[15,2,11,14],[2,18,11,14],[15,18,11,14]]
    : [[1,4,7,10],[11,4,7,10],[21,4,7,10],[1,18,7,10],[11,18,7,10],[21,18,7,10]];
  return (
    <svg width="28" height="36" viewBox="0 0 28 36" fill="none">
      {rects.map(([x,y,w,h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="1" fill={active ? '#fafafa' : '#52525b'} />
      ))}
    </svg>
  );
}

function HorizontalIcon({ active }) {
  return (
    <svg width="40" height="24" viewBox="0 0 40 24" fill="none">
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={2 + i * 9.5} y="4"
          width="8" height="16"
          rx="1"
          fill={active ? '#fafafa' : '#52525b'}
        />
      ))}
    </svg>
  );
}

function FeatureIcon({ active }) {
  const c = active ? '#fafafa' : '#52525b';
  return (
    <svg width="36" height="32" viewBox="0 0 36 32" fill="none">
      <rect x="2" y="2" width="18" height="28" rx="1" fill={c} />
      <rect x="22" y="2" width="12" height="8" rx="1" fill={c} />
      <rect x="22" y="12" width="12" height="8" rx="1" fill={c} />
      <rect x="22" y="22" width="12" height="8" rx="1" fill={c} />
    </svg>
  );
}

const ICON_MAP = {
  strip: StripIcon,
  grid: GridIcon,
  grid3: (props) => <GridIcon {...props} cols={3} />,
  horizontal: HorizontalIcon,
  feature: FeatureIcon,
};

export default function LayoutSelector({ selectedLayout, onSelect }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-[0.26em]">
          Layout
        </label>
        <span className="text-xs text-slate-400 font-mono">03</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {LAYOUTS.map((layout) => {
          const isSelected = selectedLayout === layout.id;
          const IconComp = ICON_MAP[layout.icon];
          return (
            <button
              key={layout.id}
              id={`layout-${layout.id}`}
              onClick={() => onSelect(layout.id)}
              className={`
                flex flex-col items-center gap-2 p-2.5 rounded-[1rem] transition-all duration-200 cursor-pointer border
                ${
                  isSelected
                    ? 'bg-slate-900 border-sky-300/80 shadow-lg shadow-sky-950/20'
                    : 'bg-slate-950/40 border-slate-700 hover:border-sky-300/50'
                }
              `}
            >
              <div className="w-full h-10 flex items-center justify-center">
                {IconComp && <IconComp active={isSelected} />}
              </div>
              <span
                className={`text-[9px] font-medium uppercase tracking-wider leading-tight ${
                  isSelected ? 'text-white' : 'text-slate-400'
                }`}
              >
                {layout.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
