import { useState } from 'react';
import { STICKERS } from '../assets/stickers';

export default function StickerSelector({ onSelectSticker, placedStickers = [], onRemoveSticker }) {
  const [customText, setCustomText] = useState('');

  const handleAddCustomText = () => {
    const text = customText.trim();
    if (!text) return;
    onSelectSticker({
      id: `custom-text-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: 'text',
      name: text,
      content: text,
    });
    setCustomText('');
  };

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Custom text sticker input */}
      <div>
        <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Custom Text</h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddCustomText()}
            placeholder="Type a message, name, date…"
            maxLength={40}
            className="flex-1 bg-slate-950/50 border border-slate-700 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400/60 focus:ring-1 focus:ring-sky-400/20 transition-all"
          />
          <button
            onClick={handleAddCustomText}
            disabled={!customText.trim()}
            className="px-4 py-2.5 rounded-2xl text-sm font-bold bg-sky-300/15 border border-sky-300/40 text-sky-200 hover:bg-sky-300/25 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            Add
          </button>
        </div>
      </div>

      {/* Sticker picker grid */}
      <div>
        <h3 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-[0.22em]">Stickers (Tap to add)</h3>
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-3 max-h-40 overflow-y-auto pr-2 pb-2">
          {STICKERS.map((sticker) => (
            <button
              key={sticker.id}
              onClick={() => onSelectSticker(sticker)}
              className="w-12 h-12 bg-slate-950/45 hover:bg-slate-900 flex items-center justify-center text-2xl transition-transform hover:scale-110 shadow-sm rounded-2xl border border-slate-700 hover:border-sky-300/50 cursor-pointer"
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

      {/* Placed stickers tray */}
      {placedStickers.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-[0.22em]">
              Placed ({placedStickers.length})
            </h3>
            <button
              onClick={() => placedStickers.forEach(s => onRemoveSticker(s.instanceId))}
              className="text-xs text-rose-400 hover:text-rose-300 font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
            >
              Remove All
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {placedStickers.map((s, i) => (
              <div
                key={s.instanceId}
                className="flex items-center gap-1.5 bg-slate-900/70 border border-slate-700 rounded-2xl px-3 py-1.5"
              >
                <span className="text-base leading-none select-none">
                  {s.type === 'text' ? (
                    <span className="text-sm text-slate-200 max-w-[80px] truncate block">{s.content}</span>
                  ) : (
                    <img
                      src={`data:image/svg+xml;utf8,${encodeURIComponent(s.content)}`}
                      alt={s.name}
                      className="w-5 h-5 object-contain"
                    />
                  )}
                </span>
                <span className="text-xs text-slate-500 font-medium">{i + 1}</span>
                <button
                  onClick={() => onRemoveSticker(s.instanceId)}
                  className="w-5 h-5 ml-1 flex items-center justify-center rounded-full bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer border border-rose-500/40 hover:border-rose-500"
                  title="Remove sticker"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
