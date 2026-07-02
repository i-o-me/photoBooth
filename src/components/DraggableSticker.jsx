import { useState, useEffect, useRef } from 'react';

// ── rotation SVG icon ────────────────────────────────────────────
const RotateIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.5 2v6h-6" />
    <path d="M21.34 15.57a10 10 0 1 1-.57-8.38" />
  </svg>
);

// ── main component ───────────────────────────────────────────────
export default function DraggableSticker({ sticker, containerRef, onUpdate, onDelete }) {
  const [isDragging, setIsDragging] = useState(false);
  const [hasMoved, setHasMoved]     = useState(false);
  const [isSelected, setIsSelected] = useState(false);
  const [position, setPosition]     = useState({ x: sticker.x, y: sticker.y });
  const rootRef    = useRef(null);
  const contentRef = useRef(null);

  // sync position with props (undo / reset), never while dragging
  useEffect(() => {
    if (!isDragging) setPosition({ x: sticker.x, y: sticker.y });
  }, [sticker.x, sticker.y, isDragging]);

  // deselect on outside click (bubble phase + contains guard)
  useEffect(() => {
    if (!isSelected) return;
    const handler = (e) => {
      if (rootRef.current?.contains(e.target)) return;
      setIsSelected(false);
    };
    window.addEventListener('pointerdown', handler);
    return () => window.removeEventListener('pointerdown', handler);
  }, [isSelected]);

  // ── body drag ───────────────────────────────────────────────────
  const handlePointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setHasMoved(false);
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || !containerRef.current) return;
    setHasMoved(true);
    const r  = containerRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width)  * 100));
    const ny = Math.max(0, Math.min(100, ((e.clientY - r.top)  / r.height) * 100));
    setPosition({ x: nx, y: ny });
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    onUpdate({ ...sticker, x: position.x, y: position.y });
    if (!hasMoved) setIsSelected(true);   // tap → select
  };

  // helper: get sticker centre in screen px
  const getCenter = () => {
    const r = containerRef.current.getBoundingClientRect();
    return {
      cx: r.left + (position.x / 100) * r.width,
      cy: r.top  + (position.y / 100) * r.height,
    };
  };

  // ── corner resize handle ────────────────────────────────────────
  const handleResizeDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const { cx, cy } = getCenter();
    const initDist   = Math.hypot(e.clientX - cx, e.clientY - cy);
    const initSize   = sticker.size || 50;

    const onMove = (me) => {
      const dist    = Math.hypot(me.clientX - cx, me.clientY - cy);
      const newSize = Math.round(Math.max(20, Math.min(160, initSize * (dist / initDist))));
      onUpdate({ ...sticker, size: newSize });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup',   onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup',   onUp);
  };

  // ── rotation handle ─────────────────────────────────────────────
  const handleRotateDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const { cx, cy }  = getCenter();
    const initAngle   = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
    const initRot     = sticker.rotation || 0;

    const onMove = (me) => {
      const angle  = Math.atan2(me.clientY - cy, me.clientX - cx) * (180 / Math.PI);
      onUpdate({ ...sticker, rotation: Math.round(initRot + (angle - initAngle)) });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup',   onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup',   onUp);
  };

  // ── sizing ───────────────────────────────────────────────────────
  // half = half the visual size of the sticker content + padding
  const sz   = sticker.size || 50;
  const half = sz / 2 + 10;     // bounding box half-extent
  const ROT  = half + 24;       // rotation handle distance from center

  // shared handle style
  const handleBase = {
    position:        'absolute',
    width:            20,
    height:           20,
    borderRadius:    '50%',
    background:      'white',
    border:          '2px solid #38bdf8',
    boxShadow:       '0 2px 8px rgba(0,0,0,0.5)',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    touchAction:     'none',
    color:           '#0f172a',
    zIndex:           200,
    // centre each handle on its anchor point
    transform:       'translate(-50%, -50%)',
  };

  return (
    /*
     * Root is a ZERO-SIZE anchor (width:0, height:0) placed exactly at the
     * sticker's logical centre. Everything — content, handles, bounding box —
     * is absolutely positioned relative to this point.
     * Rotation is applied here so all children rotate around the centre.
     */
    <div
      ref={rootRef}
      style={{
        position:  'absolute',
        left:      `${position.x}%`,
        top:       `${position.y}%`,
        width:      0,
        height:     0,
        transform: `rotate(${sticker.rotation || 0}deg)`,
        zIndex:    isDragging ? 50 : sticker.zIndex || 10,
      }}
    >
      {/* ── draggable sticker content ── */}
      <div
        ref={contentRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          position:   'absolute',
          transform:  'translate(-50%, -50%)',
          fontSize:   `${sz}px`,
          cursor:      isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect:  'none',
          lineHeight:  1,
        }}
      >
        {sticker.type === 'text' && <span>{sticker.content}</span>}
        {sticker.type === 'svg' && (
          <img
            src={`data:image/svg+xml;utf8,${encodeURIComponent(sticker.content)}`}
            alt={sticker.name}
            draggable={false}
            style={{ width: sz, height: sz, display: 'block', pointerEvents: 'none' }}
          />
        )}
      </div>

      {/* ── selection UI (only when selected and not dragging body) ── */}
      {isSelected && !isDragging && (
        <>
          {/* dashed bounding box — centred on origin */}
          <div style={{
            position:   'absolute',
            top:        -half,
            left:       -half,
            width:       half * 2,
            height:      half * 2,
            border:     '1.5px dashed rgba(125,211,252,0.65)',
            borderRadius: 8,
            pointerEvents: 'none',
          }} />

          {/* connector line to rotation handle */}
          <div style={{
            position:   'absolute',
            top:        -ROT,
            left:       -0.75,
            width:       1.5,
            height:      ROT - half,
            background: 'rgba(125,211,252,0.5)',
            pointerEvents: 'none',
          }} />

          {/* ── rotation handle ── */}
          <div
            onPointerDown={handleRotateDown}
            title="Drag to rotate"
            style={{ ...handleBase, top: -ROT, left: 0, cursor: 'crosshair', background: '#0f172a', border: '2px solid #38bdf8', color: '#7dd3fc' }}
          >
            <RotateIcon />
          </div>

          {/* ── corner resize handles ── */}
          {[
            { top: -half, left: -half, cursor: 'nwse-resize' },
            { top: -half, left:  half, cursor: 'nesw-resize' },
            { top:  half, left: -half, cursor: 'nesw-resize' },
            { top:  half, left:  half, cursor: 'nwse-resize' },
          ].map(({ top, left, cursor }, i) => (
            <div
              key={i}
              onPointerDown={handleResizeDown}
              title="Drag to resize"
              style={{ ...handleBase, top, left, cursor, width: 16, height: 16 }}
            />
          ))}

          {/* ── delete button (top-right corner) ── */}
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onDelete(sticker.instanceId); }}
            title="Remove sticker"
            style={{
              position:       'absolute',
              top:             -(half + 8),
              left:             half + 8,
              transform:       'translate(-50%, -50%)',
              width:            22,
              height:           22,
              borderRadius:    '50%',
              background:      'linear-gradient(135deg,#ef4444,#b91c1c)',
              border:          '2px solid white',
              color:           'white',
              fontSize:         10,
              fontWeight:       700,
              cursor:          'pointer',
              display:         'flex',
              alignItems:      'center',
              justifyContent:  'center',
              boxShadow:       '0 2px 8px rgba(0,0,0,0.45)',
              zIndex:           300,
              lineHeight:        1,
            }}
          >✕</button>

          {/* ── z-order buttons (below bounding box) ── */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            style={{
              position:  'absolute',
              top:        half + 8,
              left:       0,
              transform: 'translateX(-50%)',
              display:   'flex',
              gap:        4,
              zIndex:     200,
            }}
          >
            {[
              { label: '↑ Front', onClick: () => onUpdate({ ...sticker, zIndex: (sticker.zIndex || 10) + 1 }) },
              { label: '↓ Back',  onClick: () => onUpdate({ ...sticker, zIndex: Math.max(1, (sticker.zIndex || 10) - 1) }) },
            ].map(({ label, onClick }) => (
              <button
                key={label}
                onClick={(e) => { e.stopPropagation(); onClick(); }}
                style={{
                  fontSize:       9,
                  padding:        '3px 6px',
                  borderRadius:    6,
                  border:         '1px solid rgba(148,163,184,0.25)',
                  background:     'rgba(15,23,42,0.88)',
                  color:          '#94a3b8',
                  cursor:         'pointer',
                  backdropFilter: 'blur(8px)',
                  whiteSpace:     'nowrap',
                  boxShadow:      '0 2px 6px rgba(0,0,0,0.4)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
