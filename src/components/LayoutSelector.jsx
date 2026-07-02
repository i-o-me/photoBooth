import { LAYOUTS } from '../assets/layouts';

// Icon components for each layout type
function StripIcon({ active }) {
  const c = active ? '#ffffff' : '#475569';
  return (
    <svg width="28" height="40" viewBox="0 0 28 40" fill="none">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="4" y={3 + i * 9} width="20" height="7" rx="1" fill={c} />
      ))}
    </svg>
  );
}

function GridIcon({ active, cols = 2 }) {
  const c = active ? '#ffffff' : '#475569';
  const rects = cols === 2
    ? [[2,2,11,14],[15,2,11,14],[2,18,11,14],[15,18,11,14]]
    : [[1,4,7,10],[11,4,7,10],[21,4,7,10],[1,18,7,10],[11,18,7,10],[21,18,7,10]];
  return (
    <svg width="28" height="36" viewBox="0 0 28 36" fill="none">
      {rects.map(([x,y,w,h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="1" fill={c} />
      ))}
    </svg>
  );
}

function HorizontalIcon({ active }) {
  const c = active ? '#ffffff' : '#475569';
  return (
    <svg width="40" height="24" viewBox="0 0 40 24" fill="none">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={2 + i * 9.5} y="4" width="8" height="16" rx="1" fill={c} />
      ))}
    </svg>
  );
}

function FeatureIcon({ active }) {
  const c = active ? '#ffffff' : '#475569';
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
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        {LAYOUTS.map((layout) => {
          const isSelected = selectedLayout === layout.id;
          const IconComp = ICON_MAP[layout.icon];
          return (
            <button
              key={layout.id}
              id={`layout-${layout.id}`}
              onClick={() => onSelect(layout.id)}
              className={`
                flex flex-col items-center justify-center gap-4 p-5 rounded-[1.25rem] transition-all duration-300 cursor-pointer w-full
                ${isSelected ? 'app-choice-card-selected scale-105 z-10' : 'app-choice-card'}
              `}
            >
              <div className="w-full h-12 flex items-center justify-center opacity-90">
                {IconComp && <IconComp active={isSelected} />}
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className={`text-[10px] font-bold uppercase tracking-widest leading-tight ${isSelected ? 'text-indigo-200' : 'text-slate-300'}`}>
                  {layout.name}
                </span>
                <span className="text-[9px] text-slate-500 font-medium">
                  {layout.supportedShots.join('/')} shots
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
