import { useState, useEffect } from 'react';

export default function DraggableSticker({ sticker, containerRef, onUpdate, onDelete }) {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: sticker.x, y: sticker.y });
  const [isHovered, setIsHovered] = useState(false);

  // Keep position in sync with external prop updates (e.g., on undo/reset)
  // but don't override while the user is actively dragging
  useEffect(() => {
    if (!isDragging) {
      setPosition({ x: sticker.x, y: sticker.y });
    }
  }, [sticker.x, sticker.y, isDragging]);
  
  const handlePointerDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    e.target.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || !containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    
    let newX = ((e.clientX - containerRect.left) / containerRect.width) * 100;
    let newY = ((e.clientY - containerRect.top) / containerRect.height) * 100;
    
    newX = Math.max(0, Math.min(100, newX));
    newY = Math.max(0, Math.min(100, newY));
    
    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.target.releasePointerCapture(e.pointerId);
    onUpdate({ ...sticker, x: position.x, y: position.y });
  };

  return (
    <div
      className="absolute flex flex-col items-center justify-center cursor-move touch-none"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: `translate(-50%, -50%) rotate(${sticker.rotation || 0}deg)`,
        fontSize: `${sticker.size || 40}px`,
        zIndex: isDragging ? 50 : sticker.zIndex || 10,
        userSelect: 'none'
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {sticker.type === 'text' && <span>{sticker.content}</span>}
      {sticker.type === 'svg' && (
        <img 
          src={`data:image/svg+xml;utf8,${encodeURIComponent(sticker.content)}`} 
          alt={sticker.name} 
          className="w-16 h-16 object-contain pointer-events-none"
          style={{ width: `${sticker.size || 60}px` }}
        />
      )}
      
      {isHovered && !isDragging && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(sticker.instanceId);
          }}
          className="absolute -top-3 -right-3 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs shadow-md border border-white"
        >
          ✕
        </button>
      )}
    </div>
  );
}
