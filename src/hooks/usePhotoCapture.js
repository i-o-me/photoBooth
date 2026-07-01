import { useState, useCallback } from 'react';

export function usePhotoCapture() {
  const [photos, setPhotos] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [currentShot, setCurrentShot] = useState(0);
  const [compositeUrl, setCompositeUrl] = useState(null);
  const [shotCount, setShotCount] = useState(4);

  const captureFrame = useCallback((videoElement, isMirrored) => {
    const MEDIUM_MAX_WIDTH = 640;
    const srcW = videoElement.videoWidth;
    const srcH = videoElement.videoHeight;

    // Scale down to medium size while preserving aspect ratio
    const scale = srcW > MEDIUM_MAX_WIDTH ? MEDIUM_MAX_WIDTH / srcW : 1;
    const outW = Math.round(srcW * scale);
    const outH = Math.round(srcH * scale);

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');

    if (isMirrored) {
      ctx.translate(outW, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(videoElement, 0, 0, outW, outH);

    if (isMirrored) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    return canvas.toDataURL('image/jpeg', 0.92);
  }, []);

  // Provide enable/disable helpers for device torch. Best-effort — may
  // not be supported on many devices/browsers.
  const enableTorch = useCallback(async (videoElement) => {
    try {
      const stream = videoElement && videoElement.srcObject;
      if (!stream) return null;
      const tracks = stream.getVideoTracks();
      if (!tracks || tracks.length === 0) return null;
      const track = tracks[0];
      const caps = track.getCapabilities ? track.getCapabilities() : {};
      if (caps && caps.torch) {
        try {
          await track.applyConstraints({ advanced: [{ torch: true }] });
          return track;
        } catch (e) {
          console.warn('Failed to apply torch constraint:', e);
          return null;
        }
      }
    } catch (e) {
      console.warn('Error reading video capabilities:', e);
      return null;
    }
    return null;
  }, []);

  const disableTorch = useCallback(async (track) => {
    try {
      if (!track) return;
      await track.applyConstraints({ advanced: [{ torch: false }] });
    } catch (e) {
      console.warn('Failed to disable torch:', e);
    }
  }, []);

  const compositeStrip = useCallback((photoDataUrls, pattern, shape, filterValue, layout, stickers = [], frame = null) => {
    return new Promise((resolve) => {
      const imgPromises = photoDataUrls.map(
        (url) =>
          new Promise((res) => {
            const img = new Image();
            img.onload = () => res(img);
            img.onerror = () => {
              console.warn('Failed to load photo data URL');
              res(img); // return broken image to avoid hanging
            };
            img.src = url;
          })
      );

      Promise.all(imgPromises).then(async (images) => {
        const count = images.length;
        const photoWidth = images[0].width;
        const photoHeight = images[0].height;

        let totalWidth, totalHeight, positions;

        if (layout && layout.getLayout) {
          const layoutResult = layout.getLayout(photoWidth, photoHeight, count);
          totalWidth = layoutResult.width;
          totalHeight = layoutResult.height;
          positions = layoutResult.positions;
        } else {
          const borderSize = 32;
          const stripPadding = 96;
          totalWidth = photoWidth + stripPadding * 2;
          totalHeight = stripPadding * 2 + photoHeight * count + borderSize * (count - 1);
          positions = Array.from({ length: count }, (_, i) => ({
            x: stripPadding,
            y: stripPadding + i * (photoHeight + borderSize),
            w: photoWidth,
            h: photoHeight,
          }));
        }

        const canvas = document.createElement('canvas');
        canvas.width = totalWidth;
        canvas.height = totalHeight;
        const ctx = canvas.getContext('2d');

        // Background (or preloaded frame) — for image frames we detect alpha and
        // draw them as background if opaque, or reserve them for overlay if they
        // contain transparency.
        let frameImg = null;
        let frameHasAlpha = false;
        let processedFrameCanvas = null;

        if (pattern) {
          if (pattern.type === 'color') {
            ctx.fillStyle = pattern.value;
            ctx.fillRect(0, 0, totalWidth, totalHeight);
          } else if (pattern.type === 'gradient') {
            const grad = ctx.createLinearGradient(0, 0, totalWidth, totalHeight);
            grad.addColorStop(0, pattern.value[0]);
            grad.addColorStop(1, pattern.value[1]);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, totalWidth, totalHeight);
          } else if (pattern.type === 'pattern' && pattern.generate) {
            pattern.generate(ctx, totalWidth, totalHeight);
          } else if (pattern.type === 'image' && pattern.value) {
            await new Promise((res) => {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => {
                try {
                  const tcanvas = document.createElement('canvas');
                  tcanvas.width = totalWidth;
                  tcanvas.height = totalHeight;
                  const tctx = tcanvas.getContext('2d');
                  tctx.drawImage(img, 0, 0, totalWidth, totalHeight);

                  const imgData = tctx.getImageData(0, 0, totalWidth, totalHeight);
                  const data = imgData.data;
                  let alphaFound = false;

                  // 1. Check if the image already has native transparency
                  for (let i = 0; i < data.length; i += 4) {
                    if (data[i + 3] < 255) {
                      alphaFound = true;
                      break;
                    }
                  }

                  // 2. If it's a completely flat image, sample the center of the first photo slot
                  // to find the placeholder color (chromakey), and convert it to transparency.
                  if (!alphaFound && positions && positions.length > 0) {
                    const firstPos = positions[0];
                    const cx = Math.floor(firstPos.x + firstPos.w / 2);
                    const cy = Math.floor(firstPos.y + firstPos.h / 2);

                    if (cx >= 0 && cx < totalWidth && cy >= 0 && cy < totalHeight) {
                      const targetIdx = (cy * totalWidth + cx) * 4;
                      const tr = data[targetIdx];
                      const tg = data[targetIdx + 1];
                      const tb = data[targetIdx + 2];

                      for (let i = 0; i < data.length; i += 4) {
                        const dist = Math.abs(data[i] - tr) + Math.abs(data[i + 1] - tg) + Math.abs(data[i + 2] - tb);
                        // 30 tolerance handles JPG compression artifacts safely
                        if (dist < 30) {
                          data[i + 3] = 0; // Punch hole
                          alphaFound = true;
                        }
                      }
                    }
                  }

                  tctx.putImageData(imgData, 0, 0);
                  processedFrameCanvas = tcanvas;
                  frameHasAlpha = alphaFound;
                } catch (e) {
                  console.warn('Failed to process frame image:', e);
                  frameHasAlpha = false;
                }
                res();
              };
              img.onerror = () => res();
              img.src = pattern.value;
            });

            if (!frameHasAlpha && processedFrameCanvas) {
              // draw opaque frame as background
              ctx.drawImage(processedFrameCanvas, 0, 0, totalWidth, totalHeight);
            } else if (!frameHasAlpha) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, totalWidth, totalHeight);
            }
          }
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, totalWidth, totalHeight);
        }

        // --- Draw photos (filter scoped ONLY to photo layer) ---
        if (frameHasAlpha && processedFrameCanvas) {
          // Draw photos onto offscreen canvas, then mask by frame transparency
          const photosC = document.createElement('canvas');
          photosC.width = totalWidth;
          photosC.height = totalHeight;
          const pctx = photosC.getContext('2d');

          // Apply filter only inside the offscreen photo canvas
          if (filterValue && filterValue !== 'none') {
            pctx.filter = filterValue;
          }
          images.forEach((img, i) => {
            if (positions[i]) {
              const pos = positions[i];
              pctx.save();
              if (shape && shape.clip) {
                shape.clip(pctx, pos.x, pos.y, pos.w, pos.h);
                pctx.clip();
              }
              pctx.drawImage(img, pos.x, pos.y, pos.w, pos.h);
              pctx.restore();
            }
          });
          pctx.filter = 'none';

          // Create mask from frame alpha (transparent areas → opaque in mask)
          const maskC = document.createElement('canvas');
          maskC.width = totalWidth;
          maskC.height = totalHeight;
          const mctx = maskC.getContext('2d');
          mctx.drawImage(processedFrameCanvas, 0, 0, totalWidth, totalHeight);

          try {
            const id = mctx.getImageData(0, 0, totalWidth, totalHeight);
            const data = id.data;
            for (let i = 0; i < data.length; i += 4) {
              const a = data[i + 3];
              data[i] = 255;
              data[i + 1] = 255;
              data[i + 2] = 255;
              data[i + 3] = a === 0 ? 255 : 0;
            }
            id.data.set(data);
            mctx.putImageData(id, 0, 0);
          } catch (e) {
            console.warn('Failed to extract mask data:', e);
            mctx.clearRect(0, 0, totalWidth, totalHeight);
            mctx.fillStyle = '#fff';
            const cx = Math.floor(totalWidth * 0.1);
            const cy = Math.floor(totalHeight * 0.1);
            mctx.fillRect(cx, cy, totalWidth - cx * 2, totalHeight - cy * 2);
          }

          ctx.drawImage(photosC, 0, 0);
          ctx.globalCompositeOperation = 'destination-in';
          ctx.drawImage(maskC, 0, 0);
          ctx.globalCompositeOperation = 'source-over';
        } else {
          // Scope filter only to photo draws
          if (filterValue && filterValue !== 'none') {
            ctx.filter = filterValue;
          }
          images.forEach((img, i) => {
            if (positions[i]) {
              const pos = positions[i];
              ctx.save();
              if (shape && shape.clip) {
                shape.clip(ctx, pos.x, pos.y, pos.w, pos.h);
                ctx.clip();
              }
              ctx.drawImage(img, pos.x, pos.y, pos.w, pos.h);
              ctx.restore();
            }
          });
          ctx.filter = 'none'; // reset after photos, BEFORE stickers & frame
        }

        // Load SVG stickers if needed
        const loadedStickers = await Promise.all(stickers.map(async (sticker) => {
          if (sticker.type === 'svg') {
            return new Promise((res) => {
              const img = new Image();
              img.onload = () => res({ ...sticker, imgElement: img });
              img.onerror = () => {
                console.warn('Failed to load SVG sticker');
                res(sticker);
              };
              img.src = `data:image/svg+xml;utf8,${encodeURIComponent(sticker.content)}`;
            });
          }
          return sticker;
        }));

        loadedStickers.forEach((sticker) => {
          ctx.save();
          const pixelX = (sticker.x / 100) * totalWidth;
          const pixelY = (sticker.y / 100) * totalHeight;

          ctx.translate(pixelX, pixelY);
          ctx.rotate((sticker.rotation || 0) * Math.PI / 180);

          const scaleFactor = totalWidth / 300;

          if (sticker.type === 'text') {
            const fontSize = (sticker.size || 40) * scaleFactor;
            ctx.font = `${fontSize}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sticker.content, 0, 0);
          } else if (sticker.type === 'svg' && sticker.imgElement) {
            const width = (sticker.size || 60) * scaleFactor;
            const height = width / (sticker.aspectRatio || 1);
            ctx.drawImage(sticker.imgElement, -width / 2, -height / 2, width, height);
          }

          ctx.restore();
        });
        // If the selected pattern is an image frame and we detected alpha, draw
        // it on top. If it was opaque we already drew it as the background.
        if (pattern && pattern.type === 'image' && pattern.value && frameHasAlpha) {
          if (processedFrameCanvas) {
            try {
              ctx.drawImage(processedFrameCanvas, 0, 0, totalWidth, totalHeight);
            } catch (e) {
              console.warn('Error drawing processed frame canvas:', e);
            }
          }
        }

        // Draw the selected frame overlay (from frameGenerators) if available
        if (frame && frame.generate) {
          try {
            const frameCanvas = frame.generate(totalWidth, totalHeight);
            ctx.drawImage(frameCanvas, 0, 0, totalWidth, totalHeight);
          } catch (e) {
            console.warn('Error generating frame overlay:', e);
          }
        }

        resolve(canvas.toDataURL('image/png'));
      });
    });
  }, []);

  const startCapture = useCallback(async (videoElement, isMirrored, countdownFn, numShots) => {
    const count = numShots || shotCount;
    setShotCount(count);
    setIsCapturing(true);
    setPhotos([]);
    setCompositeUrl(null);
    const captured = [];
    for (let i = 0; i < count; i++) {
      setCurrentShot(i + 1);
      await countdownFn();

      // Try to enable device torch briefly for mobile devices. We enable,
      // wait a short moment for hardware, capture, then disable.
      let torchTrack = null;
      try {
        torchTrack = await enableTorch(videoElement);
        if (torchTrack) {
          // small delay to allow torch to engage
          await new Promise((res) => setTimeout(res, 60));
        }
      } catch (e) {
        console.warn('Torch activation failed:', e);
        torchTrack = null;
      }

      const photo = captureFrame(videoElement, isMirrored);

      if (torchTrack) {
        // disable shortly after capture
        setTimeout(() => {
          disableTorch(torchTrack);
        }, 120);
      }

      captured.push(photo);
      setPhotos([...captured]);
      if (i < count - 1) {
        await new Promise((res) => setTimeout(res, 1500));
      }
    }
    setIsCapturing(false);
    setCurrentShot(0);
    return captured;
  }, [captureFrame, shotCount, enableTorch, disableTorch]);

  const retakeSingle = useCallback(async (index, videoElement, isMirrored, countdownFn) => {
    setIsCapturing(true);
    setCurrentShot(index + 1);
    await countdownFn();

    let torchTrack = null;
    try {
      torchTrack = await enableTorch(videoElement);
      if (torchTrack) {
        await new Promise((res) => setTimeout(res, 60));
      }
    } catch (e) {
      console.warn('Torch activation failed:', e);
      torchTrack = null;
    }

    const photo = captureFrame(videoElement, isMirrored);

    if (torchTrack) {
      setTimeout(() => {
        disableTorch(torchTrack);
      }, 120);
    }

    setPhotos((prev) => {
      const updated = [...prev];
      updated[index] = photo;
      return updated;
    });
    setIsCapturing(false);
    setCurrentShot(0);
    return photo;
  }, [captureFrame, enableTorch, disableTorch]);

  const generateComposite = useCallback(async (filterValue, pattern, shape, layout, stickers = [], frame = null) => {
    if (photos.length === 0) return null;
    const url = await compositeStrip(photos, pattern, shape, filterValue, layout, stickers, frame);
    setCompositeUrl(url);
    return url;
  }, [photos, compositeStrip]);

  const setPhotosDirectly = useCallback((newPhotos) => {
    setPhotos(newPhotos);
  }, []);

  const reset = useCallback(() => {
    setPhotos([]);
    setCompositeUrl(null);
    setIsCapturing(false);
    setCurrentShot(0);
  }, []);

  return { photos, isCapturing, currentShot, compositeUrl, shotCount, setShotCount, startCapture, retakeSingle, generateComposite, setPhotosDirectly, reset };
}
