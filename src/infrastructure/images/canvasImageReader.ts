import type { ImageReader } from '../../features/admin/ports';
import { AppError } from '../../shared/errors';

const MAX_IMAGE_SIDE_PX = 900;
const JPEG_QUALITY = 0.82;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new AppError('validation_failed', 'The file is not a readable image.'));
    };
    image.src = url;
  });
}

/** Shrinks photos before keeping them, so the prototype's browser storage does not fill up at once. */
export const canvasImageReader: ImageReader = {
  async read(file) {
    const image = await loadImage(file);
    const scale = Math.min(1, MAX_IMAGE_SIDE_PX / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext('2d');
    if (context === null) throw new AppError('unexpected_state', 'Canvas 2D context is unavailable.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  },
};
