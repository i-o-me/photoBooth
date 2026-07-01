export default function CountdownOverlay({ count, showFlash }) {
  if (!count && !showFlash) return null;

  const isMobile = typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad|iPod|Windows Phone/i.test(navigator.userAgent);

  return (
    <div className="absolute inset-0 z-30 pointer-events-none">
      {count && (
        <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center">
          <span
            key={count}
            className="text-[140px] sm:text-[180px] font-bold text-zinc-50 drop-shadow-xl animate-countdown-pop tabular-nums tracking-tighter"
          >
            {count}
          </span>
        </div>
      )}
      {showFlash && !isMobile && (
        <div className="fixed inset-0 z-[9999] bg-white animate-flash pointer-events-none" />
      )}
    </div>
  );
}
