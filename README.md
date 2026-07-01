# 📸 Photo Booth

A beautiful, premium, fully client-side online photo booth web application. Capture fun photo strips with varying layouts, filters, stickers, custom image frames, and backgrounds — right in your browser.

## Features

- **Customizable Layouts & Shots** — Choose between 3, 4, or 6 shots. Arrange them in Classic Strips, 2-Column or 3-Column Grids, Horizontal strips, or Feature layouts.
- **Review & Retake** — Review each individual shot after capture and choose to retake specific photos you aren't happy with before finalizing the strip.
- **Live Filters** — None, B&W, Sepia, and Vintage with real-time camera previews.
- **Advanced Editing Studio**:
  - **Stickers**: Add, scale, rotate, and drag SVG stickers and text emojis onto your photo strip.
  - **Backgrounds**: Choose between solid colors, gradients, and tiled patterns.
  - **Custom Image Frames**: Support for fully transparent image frame overlays that dynamically adapt to your selected layout using advanced canvas hole-punch compositing.
  - **Frame Borders**: Add classic, film strip, sparkle, or heart border overlays.
- **100% Private** — Photos never leave your device. All rendering, compositing, and downloading happens client-side using the Canvas API. No backend required.
- **Responsive & Modern** — Works perfectly on desktop and mobile browsers with sleek UI/UX powered by Tailwind CSS v4.
- **Reliable Downloading** — Bypasses browser data URI limits by generating local Blob URLs for safe, fast, and high-quality photo strip downloads.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Adding Custom Image Frames

You can easily add your own high-quality transparent PNG image frames! 
1. Drop your images into `public/assets/frames/`.
2. Add their definitions to the `CUSTOM_FRAMES` array in `src/assets/patterns.js`. 
3. The app will automatically render them as options in the background selector!

## Production Build

```bash
npm run build
```

The `dist/` folder is a static site deployable to **Vercel**, **Netlify**, **GitHub Pages**, or any static host with zero configuration required.

## Tech Stack

- React 19 + Vite
- Tailwind CSS v4
- Browser APIs: `navigator.mediaDevices`, `<canvas>` 2D context, `URL.createObjectURL`
