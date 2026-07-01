export const STICKERS = [
  // Emojis as stickers
  { id: 'emoji-rabbit', type: 'text', content: '🐰', name: 'Rabbit' },
  { id: 'emoji-clover', type: 'text', content: '🍀', name: 'Clover' },
  { id: 'emoji-kiss', type: 'text', content: '💋', name: 'Kiss' },
  { id: 'emoji-heart', type: 'text', content: '💗', name: 'Pink Heart' },
  { id: 'emoji-bow', type: 'text', content: '🎀', name: 'Bow' },
  { id: 'emoji-sparkle', type: 'text', content: '✨', name: 'Sparkles' },
  { id: 'emoji-seal', type: 'text', content: '🦭', name: 'Seal' },
  { id: 'emoji-star', type: 'text', content: '⭐', name: 'Star' },
  { id: 'emoji-chick', type: 'text', content: '🐥', name: 'Chick' },
  { id: 'emoji-bear', type: 'text', content: '🧸', name: 'Bear' },
  { id: 'emoji-cherry', type: 'text', content: '🍒', name: 'Cherry' },
  { id: 'emoji-peach', type: 'text', content: '🍑', name: 'Peach' },
  { id: 'emoji-cat', type: 'text', content: '🐱', name: 'Cat' },
  { id: 'emoji-dog', type: 'text', content: '🐶', name: 'Dog' },
  { id: 'emoji-flower', type: 'text', content: '🌸', name: 'Flower' },
  { id: 'emoji-tulip', type: 'text', content: '🌷', name: 'Tulip' },
  { id: 'emoji-mushroom', type: 'text', content: '🍄', name: 'Mushroom' },

  // Vector / SVG stickers
  {
    id: 'svg-glasses',
    type: 'svg',
    name: 'Glasses',
    content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40"><path d="M20,20 C10,20 5,25 5,30 C5,35 10,38 20,38 C30,38 35,35 35,30 C35,25 30,20 20,20 Z M80,20 C70,20 65,25 65,30 C65,35 70,38 80,38 C90,38 95,35 95,30 C95,25 90,20 80,20 Z M35,30 C35,30 50,25 65,30" fill="none" stroke="#FF69B4" stroke-width="4"/></svg>`,
    aspectRatio: 2.5 // width / height
  },
  {
    id: 'svg-cat-ears',
    type: 'svg',
    name: 'Cat Ears',
    content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><path d="M10,60 L20,10 L45,40 L55,40 L80,10 L90,60" fill="none" stroke="#FFB6C1" stroke-width="6" stroke-linejoin="round"/></svg>`,
    aspectRatio: 1.66
  },
  {
    id: 'svg-love-text',
    type: 'svg',
    name: 'Love Text',
    content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40"><text x="50" y="30" font-family="cursive, sans-serif" font-size="30" fill="#FF1493" text-anchor="middle" font-weight="bold">LOVE</text></svg>`,
    aspectRatio: 2.5
  },
  {
    id: 'svg-crown',
    type: 'svg',
    name: 'Crown',
    content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><path d="M10,70 L20,20 L40,50 L50,10 L60,50 L80,20 L90,70 Z" fill="#FFD700" stroke="#DAA520" stroke-width="4" stroke-linejoin="round"/></svg>`,
    aspectRatio: 1.25
  },
];
