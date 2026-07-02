// Generates transparent PNG frame overlays using Canvas API

function createFrameCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

// 1. Classic — rounded border + corner circles
export function generateFrame1(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  const border = 24; // Bolder border
  const radius = 24;
  ctx.strokeStyle = '#ff6b6b';
  ctx.lineWidth = border;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.roundRect(border / 2, border / 2, width - border, height - border, radius);
  ctx.stroke();

  const cornerSize = 28;
  const offset = border + 8;
  const positions = [
    [offset, offset], [width - offset, offset],
    [offset, height - offset], [width - offset, height - offset],
  ];
  ctx.fillStyle = '#ff6b6b';
  for (const [x, y] of positions) { ctx.beginPath(); ctx.arc(x, y, cornerSize, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ffffff';
  for (const [x, y] of positions) { ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill(); }
  return canvas;
}

// 2. Film Strip
export function generateFrame2(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  const border = 20;
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, border * 2, height);
  ctx.fillRect(width - border * 2, 0, border * 2, height);
  const perfSize = 12, perfGap = 32;
  ctx.fillStyle = '#fff8f0';
  for (let y = perfGap; y < height - perfGap; y += perfGap) {
    ctx.beginPath(); ctx.roundRect(border - perfSize / 2, y - perfSize / 2, perfSize, perfSize, 3); ctx.fill();
    ctx.beginPath(); ctx.roundRect(width - border - perfSize / 2, y - perfSize / 2, perfSize, perfSize, 3); ctx.fill();
  }
  return canvas;
}

// 3. Sparkle — gradient border + star corners
export function generateFrame3(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  const border = 10;
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#f59e0b');
  gradient.addColorStop(0.5, '#ff6b6b');
  gradient.addColorStop(1, '#a855f7');
  ctx.strokeStyle = gradient;
  ctx.lineWidth = border;
  ctx.strokeRect(border / 2, border / 2, width - border, height - border);

  function drawStar(cx, cy, outerR, innerR, points) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI * i) / points - Math.PI / 2;
      if (i === 0) ctx.moveTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
      else ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#f59e0b';
  [[30,30],[width-30,30],[30,height-30],[width-30,height-30]].forEach(([x,y]) => drawStar(x,y,22,10,5));
  ctx.fillStyle = '#ff6b6b';
  [[width/2,20],[width/2,height-20],[18,height/2],[width-18,height/2]].forEach(([x,y]) => drawStar(x,y,12,5,4));
  return canvas;
}

// 4. Hearts
export function generateFrame4(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  const border = 12;
  ctx.strokeStyle = '#ff6b6b88'; ctx.lineWidth = border;
  ctx.strokeRect(border / 2, border / 2, width - border, height - border);
  ctx.strokeStyle = '#ff6b6b44'; ctx.lineWidth = 4;
  ctx.strokeRect(border + 6, border + 6, width - border * 2 - 12, height - border * 2 - 12);

  function drawHeart(cx, cy, size) {
    ctx.beginPath();
    const topY = cy - size * 0.4;
    ctx.moveTo(cx, cy + size * 0.6);
    ctx.bezierCurveTo(cx - size, cy - size * 0.2, cx - size * 0.5, topY - size * 0.5, cx, topY + size * 0.1);
    ctx.bezierCurveTo(cx + size * 0.5, topY - size * 0.5, cx + size, cy - size * 0.2, cx, cy + size * 0.6);
    ctx.fill();
  }
  ctx.fillStyle = '#ff6b6b';
  [[28,28,18],[width-28,28,18],[28,height-28,18],[width-28,height-28,18]].forEach(([x,y,s]) => drawHeart(x,y,s));
  ctx.fillStyle = '#ff6b6b66';
  for (let x = 80; x < width - 40; x += 80) { drawHeart(x, 14, 8); drawHeart(x, height - 14, 8); }
  for (let y = 80; y < height - 40; y += 80) { drawHeart(14, y, 8); drawHeart(width - 14, y, 8); }
  return canvas;
}

// 5. Minimal — thin white border with subtle corners
export function generateFrame5(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  const inset = 12;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  // Corner marks
  const markLen = 20;
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff88';
  // top-left
  ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(4 + markLen, 4); ctx.moveTo(4, 4); ctx.lineTo(4, 4 + markLen); ctx.stroke();
  // top-right
  ctx.beginPath(); ctx.moveTo(width - 4, 4); ctx.lineTo(width - 4 - markLen, 4); ctx.moveTo(width - 4, 4); ctx.lineTo(width - 4, 4 + markLen); ctx.stroke();
  // bottom-left
  ctx.beginPath(); ctx.moveTo(4, height - 4); ctx.lineTo(4 + markLen, height - 4); ctx.moveTo(4, height - 4); ctx.lineTo(4, height - 4 - markLen); ctx.stroke();
  // bottom-right
  ctx.beginPath(); ctx.moveTo(width - 4, height - 4); ctx.lineTo(width - 4 - markLen, height - 4); ctx.moveTo(width - 4, height - 4); ctx.lineTo(width - 4, height - 4 - markLen); ctx.stroke();
  return canvas;
}

// 6. Polaroid — thick white bottom border
export function generateFrame6(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  const side = 16, top = 16, bottom = 60;
  ctx.fillStyle = '#ffffff';
  // Top
  ctx.fillRect(0, 0, width, top);
  // Bottom
  ctx.fillRect(0, height - bottom, width, bottom);
  // Left
  ctx.fillRect(0, 0, side, height);
  // Right
  ctx.fillRect(width - side, 0, side, height);
  // Subtle shadow line
  ctx.fillStyle = '#00000010';
  ctx.fillRect(side, top, width - side * 2, 2);
  return canvas;
}

// 7. Neon Glow — glowing colored border
export function generateFrame7(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  const inset = 14;
  // Outer glow
  ctx.shadowColor = '#00ffcc';
  ctx.shadowBlur = 20;
  ctx.strokeStyle = '#00ffcc';
  ctx.lineWidth = 4;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  // Inner glow
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#00ffcc66';
  ctx.lineWidth = 2;
  ctx.strokeRect(inset + 8, inset + 8, width - inset * 2 - 16, height - inset * 2 - 16);
  return canvas;
}

// 8. Dashed — dashed border with rounded corners
export function generateFrame8(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  ctx.strokeStyle = '#a1a1aa';
  ctx.lineWidth = 6; // Bolder dashed
  ctx.setLineDash([16, 8]);
  const inset = 10;
  ctx.beginPath();
  ctx.roundRect(inset, inset, width - inset * 2, height - inset * 2, 16);
  ctx.stroke();
  return canvas;
}

// 9. Starry — minimal with 4-point stars in corners and edges (Image 1)
export function generateFrame9(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  
  function draw4PointStar(cx, cy, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.quadraticCurveTo(cx, cy, cx + radius, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + radius);
    ctx.quadraticCurveTo(cx, cy, cx - radius, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - radius);
    ctx.fill();
  }

  const offset = 24;
  // Large yellow stars in top left, top right, bottom left, bottom right
  [[offset, offset], [width - offset, offset], [offset, height - offset], [width - offset, height - offset]].forEach(([x, y]) => draw4PointStar(x, y, 20, '#fcd34d'));
  
  // Smaller orange stars in middle of edges
  [[width / 2, offset], [width / 2, height - offset], [offset, height / 2], [width - offset, height / 2]].forEach(([x, y]) => draw4PointStar(x, y, 12, '#fb923c'));
  
  return canvas;
}

// 10. Scalloped — scalloped orange top/bottom with pale yellow sides (Image 2)
export function generateFrame10(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  
  const topBottomHeight = 32;
  const sideWidth = 24; // Bolder sides
  
  // Scalloped top
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(0, topBottomHeight);
  ctx.lineTo(0, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, topBottomHeight);
  // draw scallops backwards
  const scallopCount = Math.floor(width / 30);
  const scallopW = width / scallopCount;
  for (let i = scallopCount; i > 0; i--) {
    ctx.arc(i * scallopW - scallopW / 2, topBottomHeight, scallopW / 2, 0, Math.PI, false);
  }
  ctx.fill();
  
  // Scalloped bottom
  ctx.beginPath();
  ctx.moveTo(width, height - topBottomHeight);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.lineTo(0, height - topBottomHeight);
  for (let i = 0; i < scallopCount; i++) {
    ctx.arc(i * scallopW + scallopW / 2, height - topBottomHeight, scallopW / 2, Math.PI, 0, false);
  }
  ctx.fill();
  
  // Pale yellow side borders
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(0, 0, sideWidth, height);
  ctx.fillRect(width - sideWidth, 0, sideWidth, height);
  
  // Small orange dots in corners
  ctx.fillStyle = '#fb923c';
  [[sideWidth/2, topBottomHeight + 10], [width - sideWidth/2, topBottomHeight + 10], [sideWidth/2, height - topBottomHeight - 10], [width - sideWidth/2, height - topBottomHeight - 10]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI*2); ctx.fill();
  });
  
  return canvas;
}

// 11. Taped — dashed border with tape and icons (Image 3)
export function generateFrame11(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  
  // Bold dashed orange border
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 12]);
  ctx.strokeRect(16, 16, width - 32, height - 32);
  ctx.setLineDash([]); // reset
  
  // Tape rects
  ctx.save();
  ctx.translate(32, 16);
  ctx.rotate(-15 * Math.PI / 180);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-20, -10, 60, 20);
  ctx.restore();
  
  ctx.save();
  ctx.translate(width - 32, 16);
  ctx.rotate(15 * Math.PI / 180);
  ctx.fillStyle = '#fca5a5';
  ctx.fillRect(-40, -10, 60, 20);
  ctx.restore();
  
  // Heart in bottom left
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  const cx = 32, cy = height - 24, size = 12;
  const topY = cy - size * 0.4;
  ctx.moveTo(cx, cy + size * 0.6);
  ctx.bezierCurveTo(cx - size, cy - size * 0.2, cx - size * 0.5, topY - size * 0.5, cx, topY + size * 0.1);
  ctx.bezierCurveTo(cx + size * 0.5, topY - size * 0.5, cx + size, cy - size * 0.2, cx, cy + size * 0.6);
  ctx.fill();
  
  // Star in bottom right
  ctx.fillStyle = '#fcd34d';
  ctx.beginPath();
  const scx = width - 32, scy = height - 24, outerR = 12, innerR = 5, points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI * i) / points - Math.PI / 2;
    if (i === 0) ctx.moveTo(scx + r * Math.cos(angle), scy + r * Math.sin(angle));
    else ctx.lineTo(scx + r * Math.cos(angle), scy + r * Math.sin(angle));
  }
  ctx.fill();
  
  return canvas;
}

// 12. Light Leak (Warm)
export function generateLightLeak1(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  const grad1 = ctx.createRadialGradient(width * 0.9, height * 0.1, 0, width * 0.9, height * 0.1, Math.max(width, height) * 0.7);
  grad1.addColorStop(0, 'rgba(255, 120, 50, 0.6)');
  grad1.addColorStop(0.5, 'rgba(255, 40, 100, 0.2)');
  grad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad1;
  ctx.fillRect(0, 0, width, height);

  const grad2 = ctx.createRadialGradient(width * 0.1, height * 0.9, 0, width * 0.1, height * 0.9, Math.max(width, height) * 0.5);
  grad2.addColorStop(0, 'rgba(100, 50, 255, 0.4)');
  grad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad2;
  ctx.fillRect(0, 0, width, height);
  return canvas;
}

// 13. Film Dust & Scratches
export function generateDust(width, height) {
  const { canvas, ctx } = createFrameCanvas(width, height);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.lineWidth = Math.random() * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 30, y + (Math.random() * 150 + 50));
    ctx.stroke();
  }
  return canvas;
}

export const FRAMES = [
  { id: 'none', name: 'None', generate: null, color: 'transparent' },
  { id: 'classic', name: 'Classic', generate: generateFrame1, color: '#ff6b6b' },
  { id: 'filmstrip', name: 'Film Strip', generate: generateFrame2, color: '#1a1a2e' },
  { id: 'sparkle', name: 'Sparkle', generate: generateFrame3, color: '#f59e0b' },
  { id: 'hearts', name: 'Hearts', generate: generateFrame4, color: '#ff6b6b' },
  { id: 'minimal', name: 'Minimal', generate: generateFrame5, color: '#ffffff' },
  { id: 'polaroid', name: 'Polaroid', generate: generateFrame6, color: '#ffffff' },
  { id: 'neon', name: 'Neon', generate: generateFrame7, color: '#00ffcc' },
  { id: 'dashed', name: 'Dashed', generate: generateFrame8, color: '#a1a1aa' },
  { id: 'starry', name: 'Starry', generate: generateFrame9, color: '#fcd34d' },
  { id: 'scalloped', name: 'Scallop', generate: generateFrame10, color: '#fb923c' },
  { id: 'taped', name: 'Taped', generate: generateFrame11, color: '#fb923c' },
  { id: 'lightleak', name: 'Light Leak', generate: generateLightLeak1, color: '#ff7832', blendMode: 'screen' },
  { id: 'dust', name: 'Film Dust', generate: generateDust, color: '#ffffff', blendMode: 'screen' },
];
