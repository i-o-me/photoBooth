export const SHAPES = [
  { 
    id: 'rect', 
    name: 'Rectangle',
    icon: 'M4 4h16v16H4z',
    clip: (ctx, x, y, w, h) => {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
    }
  },
  { 
    id: 'rounded', 
    name: 'Rounded',
    icon: 'M6 4h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z',
    clip: (ctx, x, y, w, h) => {
      const radius = Math.min(w, h) * 0.15;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
    }
  },
  { 
    id: 'circle', 
    name: 'Circle',
    icon: 'M12 2a10 10 0 100 20 10 10 0 000-20z',
    clip: (ctx, x, y, w, h) => {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const radius = Math.min(w, h) / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    }
  },
  { 
    id: 'heart', 
    name: 'Heart',
    icon: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    clip: (ctx, x, y, w, h) => {
      ctx.beginPath();
      const topCurveHeight = h * 0.3;
      ctx.moveTo(x + w / 2, y + topCurveHeight);
      ctx.bezierCurveTo(
        x + w / 2, y, 
        x, y, 
        x, y + topCurveHeight
      );
      ctx.bezierCurveTo(
        x, y + (h + topCurveHeight) / 2, 
        x + w / 2, y + h, 
        x + w / 2, y + h
      );
      ctx.bezierCurveTo(
        x + w / 2, y + h, 
        x + w, y + (h + topCurveHeight) / 2, 
        x + w, y + topCurveHeight
      );
      ctx.bezierCurveTo(
        x + w, y, 
        x + w / 2, y, 
        x + w / 2, y + topCurveHeight
      );
    }
  }
];
