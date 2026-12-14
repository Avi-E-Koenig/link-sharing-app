// Reads the profile picture the user picked: checks it, then keeps a small
// copy as a data URL. The design asks for at most 1024×1024, but the app never
// shows it larger than 104px, and localStorage only holds about 5 MB per site,
// so the stored copy is scaled down to fit STORED_SIDE.
import { IMAGE_FORMAT, validateImageFile } from '../domain/validation.ts';

export type PictureResult = { ok: true; dataUrl: string } | { ok: false; error: string };

/** 2× the largest avatar (104px on the preview page), rounded up. */
export const STORED_SIDE = 256;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** The image scaled down to fit STORED_SIDE, or null where canvas isn't available. */
function shrink(image: HTMLImageElement, type: string): string | null {
  const scale = Math.min(1, STORED_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(type, 0.9);
}

export async function readPicture(file: File): Promise<PictureResult> {
  // Wrong type: no need to load it
  const typeError = validateImageFile(file, { width: 0, height: 0 });
  if (typeError) return { ok: false, error: typeError };

  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    if (!image) return { ok: false, error: IMAGE_FORMAT };
    const size = { width: image.naturalWidth, height: image.naturalHeight };
    const error = validateImageFile(file, size);
    if (error) return { ok: false, error };
    return { ok: true, dataUrl: shrink(image, file.type) ?? (await readAsDataUrl(file)) };
  } finally {
    URL.revokeObjectURL(url);
  }
}
