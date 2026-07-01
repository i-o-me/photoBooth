Build a free, fully client-side online photo booth web app. No backend, no database, no authentication — everything runs in the browser and photos are downloaded directly by the user, never stored or uploaded anywhere.

Tech stack


React 18 + Vite
Tailwind CSS for styling
Plain browser APIs only: navigator.mediaDevices.getUserMedia, <canvas> 2D context, canvas.toBlob() — no third-party camera or image libraries


Project structure

src/
  components/
    CameraView.jsx
    CountdownOverlay.jsx
    FilterSelector.jsx
    FrameSelector.jsx
    PhotoStrip.jsx
    DownloadButton.jsx
    StartScreen.jsx
  hooks/
    useCamera.js
    useCountdown.js
    usePhotoCapture.js
  assets/
    frames/ (4 transparent PNG overlay frames, simple geometric/border designs)
  App.jsx
  main.jsx
  index.css

Core user flow


Start screen: "Start Photo Booth" button. On click, request camera permission via getUserMedia({ video: { facingMode: 'user' }, audio: false }). Show a clear, friendly error state if permission is denied or no camera is found (not a raw browser error).
Setup screen: user picks one filter and one frame style before shooting (see options below). Live video preview shows the selected filter applied in real time via CSS filter.
Capture sequence: user clicks "Start Capture". Runs a countdown (3-2-1) before each of 4 shots, with a 1.5s pause between shots. Each shot: draw the current <video> frame onto an offscreen canvas at native resolution, applying the same filter used in preview via canvas ctx.filter.
Compositing: after 4 shots are captured, composite them vertically into a single tall canvas (classic photo-strip layout: 4 stacked photos with thin white borders between them, like a real photo booth strip). Draw the selected frame/sticker PNG as an overlay on top of the final composited strip.
Result screen: show the final strip as a preview image. Buttons: "Download" (triggers canvas.toBlob() → object URL → auto-clicked <a download>) and "Retake" (resets state and returns to setup screen, re-requesting camera stream).


Filters (implement as exact CSS/canvas filter strings)


None: no filter
B&W: grayscale(100%)
Sepia: sepia(80%)
Vintage: sepia(30%) contrast(110%) brightness(95%) saturate(130%)


Apply the same filter string to both the live <video> preview (CSS) and the canvas capture (ctx.filter) so what the user sees matches what they get.

Frames/stickers


4 simple transparent PNG frame overlays (placeholder: colored border + corner decoration is fine, I'll swap real assets later)
Selector shows thumbnails; selected frame is drawn as the top layer on the final canvas after all photos are composited


Countdown


Full-screen semi-transparent overlay on top of the video during countdown
Large animated number (3, 2, 1) with a scale/fade transition, then a brief flash effect on capture


Responsive & mobile


Must work on both desktop and mobile browsers
Mobile: default to front camera (facingMode: 'user'), and include a flip-camera button if navigator.mediaDevices.enumerateDevices() reports more than one video input
Layout must adapt: camera preview and controls stack vertically on narrow screens


Error handling


Camera permission denied → friendly message + "Try Again" button
No camera detected → friendly message explaining a camera is required
Component unmounts → always call stream.getTracks().forEach(track => track.stop()) to release the camera


Styling direction


Clean, playful, modern — rounded corners, soft shadows, a warm accent color (e.g. coral or amber), generous whitespace
Should feel like a fun consumer app, not a technical tool


Deliverables


Fully working npm run dev setup
npm run build produces a static dist/ folder deployable to Vercel or Netlify with zero config changes
Include a short README with setup instructions and a note that camera access requires HTTPS (or localhost) to work


