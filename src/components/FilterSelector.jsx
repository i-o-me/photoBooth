import { FILTERS } from '../assets/filters';

export default function FilterSelector({ selectedFilter, onSelect }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-[0.26em]">
          Filter
        </label>
        <span className="text-xs text-slate-400 font-mono">01</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {FILTERS.map((filter) => {
          const isSelected = selectedFilter === filter.id;
          return (
            <button
              key={filter.id}
              id={`filter-${filter.id}`}
              onClick={() => onSelect(filter.id)}
              className={`
                flex items-center justify-center py-2.5 px-3 rounded-xl text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em]
                transition-all duration-200 cursor-pointer border
                ${
                  isSelected
                    ? 'bg-sky-300 text-slate-950 border-sky-200'
                    : 'bg-slate-950/40 text-slate-300 border-slate-700 hover:border-sky-300/50 hover:text-white'
                }
              `}
            >
              <span className="truncate">{filter.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
