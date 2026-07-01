# 📸 Photo Booth

A free, fully client-side online photo booth web app. Capture fun 4-shot photo strips with filters and frames — right in your browser.

## Features

- **4-shot photo strip** — classic photo booth experience with countdown timer
- **Live filters** — None, B&W, Sepia, and Vintage with real-time preview
- **Decorative frames** — Classic, Film Strip, Sparkle, and Hearts overlays
- **100% private** — photos never leave your device; no uploads, no backend
- **Responsive** — works on desktop and mobile browsers
- **Camera flip** — front/back camera toggle on mobile devices

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Production Build

```bash
npm run build
```

The `dist/` folder is a static site deployable to **Vercel**, **Netlify**, or any static host with zero config changes.

## Important Notes

- **Camera access requires HTTPS** (or `localhost`) to work. If deploying, make sure your host serves over HTTPS.
- All processing happens client-side using the Canvas API — no data is ever sent to a server.
- Works best in Chrome, Firefox, Safari, and Edge (latest versions).

## Tech Stack

- React 18 + Vite
- Tailwind CSS v4
- Browser APIs: `getUserMedia`, `<canvas>` 2D context, `canvas.toBlob()`
