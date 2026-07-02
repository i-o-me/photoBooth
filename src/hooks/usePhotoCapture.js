import { useState, useCallback } from 'react';
import { playShutter } from '../utils/audio';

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

  const compositeStrip = useCallback((photoDataUrls, pattern, shape, filterValue, layout, stickers = [], frame = null, options = {}) => {
    const {
      hdScale = 1,
      borderThickness = 0,
      footerText = '',
      showDate = false,
      mirrorOutput = false,
      imageFrame = null,
    } = options;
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

        // Apply HD scale
        const scale = hdScale || 1;
        const scaledW = Math.round(totalWidth * scale);

        // Footer height for date/text stamp
        const hasFooter = footerText || showDate;
        const footerH = hasFooter ? Math.round(72 * scale) : 0;
        const scaledH = Math.round(totalHeight * scale) + footerH;

        const canvas = document.createElement('canvas');
        canvas.width = scaledW;
        canvas.height = scaledH;
        const ctx = canvas.getContext('2d');
        ctx.scale(scale, scale);

        // Load and process image frame if selected
        let processedFrameCanvas = null;
        if (imageFrame && imageFrame.value) {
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

                for (let i = 0; i < data.length; i += 4) {
                  if (data[i + 3] < 255) {
                    alphaFound = true;
                    break;
                  }
                }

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
                      if (dist < 30) {
                        data[i + 3] = 0; // Punch hole
                      }
                    }
                  }
                }
                tctx.putImageData(imgData, 0, 0);
                processedFrameCanvas = tcanvas;
              } catch (e) {
                console.warn('Failed to process frame image:', e);
              }
              res();
            };
            img.onerror = () => res();
            img.src = imageFrame.value;
          });
        }

        // 1. Draw Background Pattern
        if (pattern) {
          if (pattern.type === 'color') {
            ctx.fillStyle = pattern.value;
            ctx.fillRect(0, 0, totalWidth, totalHeight + footerH / scale);
          } else if (pattern.type === 'gradient') {
            const grad = ctx.createLinearGradient(0, 0, totalWidth, totalHeight);
            grad.addColorStop(0, pattern.value[0]);
            grad.addColorStop(1, pattern.value[1]);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, totalWidth, totalHeight + footerH / scale);
          } else if (pattern.type === 'pattern' && pattern.generate) {
            pattern.generate(ctx, totalWidth, totalHeight);
          }
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, totalWidth, totalHeight + footerH / scale);
        }

        // 2. Draw Photos
        if (filterValue && filterValue !== 'none') {
          ctx.filter = filterValue;
        }
        images.forEach((img, i) => {
          if (positions[i]) {
            const pos = positions[i];
            ctx.save();

            if (pos.rotation) {
              const cx = pos.x + pos.w / 2;
              const cy = pos.y + pos.h / 2;
              ctx.translate(cx, cy);
              ctx.rotate((pos.rotation * Math.PI) / 180);
              ctx.translate(-cx, -cy);
            }

            if (mirrorOutput) {
              const cx = pos.x + pos.w / 2;
              ctx.translate(cx, 0);
              ctx.scale(-1, 1);
              ctx.translate(-cx, 0);
            }

            if (pos.polaroid) {
                ctx.shadowColor = 'rgba(0,0,0,0.4)';
                ctx.shadowBlur = 25;
                ctx.shadowOffsetY = 15;
                ctx.fillStyle = '#ffffff';
                const pS = pos.w * 0.05;
                const pT = pos.w * 0.05;
                const pB = pos.w * 0.22;
                ctx.fillRect(pos.x - pS, pos.y - pT, pos.w + pS * 2, pos.h + pT + pB);
                ctx.shadowColor = 'transparent';
            }

            if (shape && shape.clip) {
              shape.clip(ctx, pos.x, pos.y, pos.w, pos.h);
              ctx.clip();
            }
            ctx.drawImage(img, pos.x, pos.y, pos.w, pos.h);
            ctx.restore();
          }
        });
        ctx.filter = 'none';

        // Draw border around each photo slot
        if (borderThickness > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = borderThickness;
          positions.forEach((pos) => {
            if (pos.polaroid) return; // Don't draw border on polaroids
            if (shape && shape.clip) {
              ctx.save();
              shape.clip(ctx, pos.x, pos.y, pos.w, pos.h);
              ctx.stroke();
              ctx.restore();
            } else {
              ctx.strokeRect(
                pos.x + borderThickness / 2,
                pos.y + borderThickness / 2,
                pos.w - borderThickness,
                pos.h - borderThickness
              );
            }
          });
          ctx.restore();
        }

        // Draw Image Frame Overlay (from PatternSelector) BEFORE stickers
        if (processedFrameCanvas) {
          ctx.drawImage(processedFrameCanvas, 0, 0, totalWidth, totalHeight);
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

        // Draw the selected frame overlay (from frameGenerators) if available
        if (frame && frame.generate) {
          try {
            const frameCanvas = frame.generate(totalWidth, totalHeight);
            if (frame.blendMode) ctx.globalCompositeOperation = frame.blendMode;
            ctx.drawImage(frameCanvas, 0, 0, totalWidth, totalHeight);
            ctx.globalCompositeOperation = 'source-over';
          } catch (e) {
            console.warn('Error generating frame overlay:', e);
          }
        }

        // Footer: date stamp + custom text
        if (hasFooter) {
          const footerY = totalHeight;
          const footerAreaH = footerH / scale;
          // Footer background — slightly darker than background
          ctx.save();
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.fillRect(0, footerY, totalWidth, footerAreaH);

          const parts = [];
          if (showDate) {
            parts.push(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
          }
          if (footerText) parts.push(footerText);
          const label = parts.join('  ·  ');

          const fontSize = Math.round(footerAreaH * 0.38);
          ctx.font = `600 ${fontSize}px 'Inter', 'Segoe UI', sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          // Detect if background is dark or light by checking pattern
          const isDarkBg = !pattern || pattern.type === 'color' && pattern.value && /^#[0-3]/.test(pattern.value);
          ctx.fillStyle = isDarkBg ? 'rgba(255,255,255,0.75)' : 'rgba(30,30,40,0.72)';
          ctx.fillText(label, totalWidth / 2, footerY + footerAreaH / 2);
          ctx.restore();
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
      playShutter();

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
    playShutter();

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

  const generateComposite = useCallback(async (filterValue, pattern, shape, layout, stickers = [], frame = null, options = {}) => {
    if (photos.length === 0) return null;
    const url = await compositeStrip(photos, pattern, shape, filterValue, layout, stickers, frame, options);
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
