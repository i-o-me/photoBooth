import { GIFEncoder, quantize, applyPalette } from 'gifenc';

export async function generateGifFromPhotos(photoUrls, width = 400) {
  if (!photoUrls || photoUrls.length === 0) return null;

  // Load all images
  const images = await Promise.all(
    photoUrls.map((url) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });
    })
  );

  const aspectRatio = images[0].height / images[0].width;
  const height = Math.round(width * aspectRatio);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const encoder = new GIFEncoder();

  for (let i = 0; i < images.length; i++) {
    // Draw scaled image to canvas
    ctx.drawImage(images[i], 0, 0, width, height);
    
    // Get RGBA pixel data
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Quantize into 256 colors using rgb444 format for speed and retro look
    const palette = quantize(data, 256, { format: 'rgb444' });
    
    // Map pixels to palette indices
    const index = applyPalette(data, palette, 'rgb444');

    // Write frame (delay is in milliseconds)
    encoder.writeFrame(index, width, height, { palette, delay: 600 });
  }

  // Finish encoding
  encoder.finish();
  
  // Get binary data and convert to Blob URL
  const buffer = encoder.bytes();
  const blob = new Blob([buffer], { type: 'image/gif' });
  return URL.createObjectURL(blob);
}
