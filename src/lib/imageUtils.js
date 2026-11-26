import { IMAGE_RULES } from '../types/wishlist';

/** Returns a user-facing problem description, or null when the file is acceptable. */
export function validateImageFile(file) {
  if (!IMAGE_RULES.mimeTypes.includes(file.type)) {
    return 'Only JPG, JPEG, PNG and WEBP images are allowed.';
  }
  if (file.size > IMAGE_RULES.maxBytes) {
    return 'Images must be 5 MB or smaller.';
  }
  return null;
}

/**
 * Downscales large images and re-encodes them as WebP to keep storage light.
 * Falls back to the original file if the browser cannot decode or encode it.
 */
export async function optimizeImage(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, IMAGE_RULES.maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/webp', IMAGE_RULES.quality),
    );
    if (!blob || (scale === 1 && blob.size >= file.size)) return file;
    return new File([blob], 'wish.webp', { type: 'image/webp' });
  } catch {
    return file;
  }
}
