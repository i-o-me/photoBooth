export default function PhotoStrip({ compositeUrl }) {
  if (!compositeUrl) return null;

  return (
    <div className="flex flex-col items-center">
      <div className="relative app-frame rounded-[1.75rem] p-3 max-w-xs w-full">
        <img
          src={compositeUrl}
          alt="Photo strip"
          className="w-full rounded-[1.1rem] border border-slate-700/70"
          id="photo-strip-preview"
        />
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-4 w-14 rounded-full border border-slate-400/15 bg-white/10 backdrop-blur-md rotate-2" />
      </div>
    </div>
  );
}
