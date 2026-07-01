export const PATTERNS = [
  { id: 'solid-white', type: 'color', value: '#ffffff', name: 'White' },
  { id: 'solid-pink', type: 'color', value: '#fbcfe8', name: 'Pink' },
  { id: 'solid-blue', type: 'color', value: '#bfdbfe', name: 'Blue' },
  { id: 'solid-yellow', type: 'color', value: '#fef08a', name: 'Yellow' },
  { id: 'solid-green', type: 'color', value: '#bbf7d0', name: 'Green' },
  { id: 'solid-purple', type: 'color', value: '#e9d5ff', name: 'Purple' },
  { id: 'solid-black', type: 'color', value: '#1f2937', name: 'Black' },
  { id: 'grad-sunset', type: 'gradient', value: ['#fca5a5', '#fef08a'], name: 'Sunset' },
  { id: 'grad-ocean', type: 'gradient', value: ['#93c5fd', '#a7f3d0'], name: 'Ocean' },
  {
    id: 'pattern-checkers',
    type: 'pattern',
    name: 'Checkers',
    generate: (ctx, width, height) => {
      const size = 30;
      const c = document.createElement('canvas');
      c.width = size * 2; c.height = size * 2;
      const x = c.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0,0,size*2,size*2);
      x.fillStyle = '#fbcfe8';
      x.fillRect(0,0,size,size); x.fillRect(size,size,size,size);
      const pat = ctx.createPattern(c, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0,0,width,height);
    }
  },
  {
    id: 'pattern-dots',
    type: 'pattern',
    name: 'Dots',
    generate: (ctx, width, height) => {
      const size = 40;
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const x = c.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0,0,size,size);
      x.fillStyle = '#bfdbfe';
      x.beginPath(); x.arc(size/2, size/2, 8, 0, Math.PI*2); x.fill();
      const pat = ctx.createPattern(c, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0,0,width,height);
    }
  },
  {
    id: 'pattern-stripes',
    type: 'pattern',
    name: 'Stripes',
    generate: (ctx, width, height) => {
      const size = 40;
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const x = c.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0,0,size,size);
      x.fillStyle = '#fef08a';
      x.fillRect(0,0,size/2,size);
      const pat = ctx.createPattern(c, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0,0,width,height);
    }
  }
];

// Custom image frames — only list files that actually exist in public/assets/frames/
export const CUSTOM_FRAMES = [
  { id: 'frame-default', type: 'image', value: '/assets/frames/frame.jpg', name: 'Frame Default' },
  { id: 'frame1', type: 'image', value: '/assets/frames/frame1.jpg', name: 'Frame 1' },
  { id: 'frame2', type: 'image', value: '/assets/frames/frame2.png', name: 'Frame 2' },
  { id: 'frame3', type: 'image', value: '/assets/frames/frame3.png', name: 'Frame 3' },
  { id: 'frame4', type: 'image', value: '/assets/frames/frame4.png', name: 'Frame 4' },
  { id: 'frame6', type: 'image', value: '/assets/frames/frame6.jpg', name: 'Frame 6' },
];
