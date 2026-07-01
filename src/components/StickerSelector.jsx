import { STICKERS } from '../assets/stickers';

export default function StickerSelector({ onSelectSticker }) {
  return (
    <div className="w-full">
      <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Stickers (Tap to add)</h3>
      <div className="grid grid-cols-5 sm:grid-cols-6 gap-3 max-h-48 overflow-y-auto pr-2 pb-2">
        {STICKERS.map((sticker) => (
          <button
            key={sticker.id}
            onClick={() => onSelectSticker(sticker)}
            className="w-12 h-12 bg-slate-950/45 hover:bg-slate-900 flex items-center justify-center text-2xl transition-transform hover:scale-110 shadow-sm rounded-2xl border border-slate-700 hover:border-sky-300/50"
            title={sticker.name}
          >
            {sticker.type === 'text' && sticker.content}
            {sticker.type === 'svg' && (
              <img 
                src={`data:image/svg+xml;utf8,${encodeURIComponent(sticker.content)}`} 
                alt={sticker.name} 
                className="w-8 h-8 object-contain"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
