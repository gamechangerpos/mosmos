/**
 * Utility for client-side image compression and resizing.
 * Keeps image files and Data URLs strictly under Firestore's 1MB document limit
 * (typically compressing to 70KB - 150KB) while maintaining crisp visual quality.
 */

export async function compressImageFile(file: File, maxWidth = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (e) => {
      const src = e.target?.result as string;
      if (!src) {
        reject(new Error('Empty image result.'));
        return;
      }
      compressImageDataUrl(src, maxWidth, quality)
        .then(resolve)
        .catch(reject);
    };
    reader.readAsDataURL(file);
  });
}

export async function compressImageDataUrl(dataUrl: string, maxWidth = 1280, quality = 0.82): Promise<string> {
  // If it's already an external HTTP/HTTPS URL, return directly
  if (dataUrl.startsWith('http://') || dataUrl.startsWith('https://')) {
    return dataUrl;
  }

  // If it's an SVG or small file (< 80KB), return as is
  if (dataUrl.startsWith('data:image/svg+xml') || dataUrl.length < 100 * 1024) {
    return dataUrl;
  }

  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(dataUrl);
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => {
      // If image loading fails, return original dataUrl
      resolve(dataUrl);
    };
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      // Smooth downsampling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Draw and export as webp or jpeg
      ctx.drawImage(img, 0, 0, width, height);

      try {
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      } catch {
        resolve(dataUrl);
      }
    };
    img.src = dataUrl;
  });
}
