// Layout definitions for photo strip compositing
// Each layout defines how photos are arranged on the final canvas

export const LAYOUTS = [
  {
    id: 'classic-strip',
    name: 'Classic Strip',
    description: 'Vertical photo strip',
    icon: 'strip',
    supportedShots: [3, 4, 6],
    // Returns { width, height, positions: [{ x, y, w, h }] }
    getLayout: (photoWidth, photoHeight, count) => {
      const padding = 96;
      const gap = 24;
      const w = photoWidth + padding * 2;
      const h = padding * 2 + photoHeight * count + gap * (count - 1);
      const positions = Array.from({ length: count }, (_, i) => ({
        x: padding,
        y: padding + i * (photoHeight + gap),
        w: photoWidth,
        h: photoHeight,
      }));
      return { width: w, height: h, positions };
    },
  },
  {
    id: 'grid-2col',
    name: '2-Column Grid',
    description: 'Photos in a 2-column grid',
    icon: 'grid',
    supportedShots: [4, 6],
    getLayout: (photoWidth, photoHeight, count) => {
      const padding = 96;
      const gap = 24;
      const cols = 2;
      const rows = Math.ceil(count / cols);
      const cellW = photoWidth;
      const cellH = photoHeight;
      const w = padding * 2 + cols * cellW + (cols - 1) * gap;
      const h = padding * 2 + rows * cellH + (rows - 1) * gap;
      const positions = Array.from({ length: count }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return {
          x: padding + col * (cellW + gap),
          y: padding + row * (cellH + gap),
          w: cellW,
          h: cellH,
        };
      });
      return { width: w, height: h, positions };
    },
  },
  {
    id: 'grid-3col',
    name: '3-Column Grid',
    description: 'Photos in a 3-column grid',
    icon: 'grid3',
    supportedShots: [6],
    getLayout: (photoWidth, photoHeight, count) => {
      const padding = 96;
      const gap = 24;
      const cols = 3;
      const rows = Math.ceil(count / cols);
      const cellW = Math.round(photoWidth * 0.66);
      const cellH = Math.round(photoHeight * 0.66);
      const w = padding * 2 + cols * cellW + (cols - 1) * gap;
      const h = padding * 2 + rows * cellH + (rows - 1) * gap;
      const positions = Array.from({ length: count }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return {
          x: padding + col * (cellW + gap),
          y: padding + row * (cellH + gap),
          w: cellW,
          h: cellH,
        };
      });
      return { width: w, height: h, positions };
    },
  },
  {
    id: 'horizontal',
    name: 'Horizontal',
    description: 'Photos side by side',
    icon: 'horizontal',
    supportedShots: [3, 4],
    getLayout: (photoWidth, photoHeight, count) => {
      const padding = 96;
      const gap = 24;
      const cellW = Math.round(photoWidth * 0.7);
      const cellH = Math.round(photoHeight * 0.7);
      const w = padding * 2 + count * cellW + (count - 1) * gap;
      const h = padding * 2 + cellH;
      const positions = Array.from({ length: count }, (_, i) => ({
        x: padding + i * (cellW + gap),
        y: padding,
        w: cellW,
        h: cellH,
      }));
      return { width: w, height: h, positions };
    },
  },
  {
    id: 'big-small',
    name: 'Feature',
    description: 'One big + rest small',
    icon: 'feature',
    supportedShots: [4, 6],
    getLayout: (photoWidth, photoHeight, count) => {
      const padding = 96;
      const gap = 24;
      // Big photo takes left side
      const bigW = Math.round(photoWidth * 1.2);
      const bigH = Math.round(photoHeight * 1.2);
      // Small photos stack on right
      const smallCount = count - 1;
      const smallW = Math.round(photoWidth * 0.55);
      const smallH = Math.round(photoHeight * 0.55);
      const rightColH = smallCount * smallH + (smallCount - 1) * gap;
      const totalH = Math.max(bigH, rightColH) + padding * 2;
      const w = padding * 2 + bigW + gap + smallW;
      const h = totalH;

      const positions = [
        { x: padding, y: padding, w: bigW, h: bigH },
      ];
      const rightX = padding + bigW + gap;
      const startY = padding + Math.max(0, (bigH - rightColH) / 2);
      for (let i = 0; i < smallCount; i++) {
        positions.push({
          x: rightX,
          y: startY + i * (smallH + gap),
          w: smallW,
          h: smallH,
        });
      }
      return { width: w, height: h, positions };
    },
  },
  {
    id: 'scrapbook',
    name: 'Scrapbook',
    description: 'Scattered freeform polaroids',
    icon: 'feature', // Reuse feature icon for now
    supportedShots: [3, 4, 6],
    getLayout: (photoWidth, photoHeight, count) => {
      const padding = 160;
      const w = photoWidth * 2;
      const h = photoHeight * Math.ceil(count / 2) + padding * 2;
      
      const rotations = [-6, 4, 8, -5, 7, -9];
      const positions = Array.from({ length: count }, (_, i) => {
        const row = Math.floor(i / 2);
        const col = i % 2;
        // Stagger X and Y slightly
        const staggerX = (i % 3 === 0) ? -40 : 20;
        const staggerY = (i % 2 === 0) ? 0 : 80;
        
        const xOffset = (col === 0 ? padding : padding + photoWidth - 80) + staggerX;
        const yOffset = padding + row * (photoHeight - 60) + staggerY;
        
        return {
          x: xOffset,
          y: yOffset,
          w: Math.round(photoWidth * 0.75),
          h: Math.round(photoHeight * 0.75),
          rotation: rotations[i % rotations.length],
          polaroid: true
        };
      });
      return { width: w, height: h, positions };
    },
  },
];
