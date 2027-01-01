/** Longest side of a photo added to a post: big enough for the post page, small enough to keep. */
export const POST_PHOTO_MAX_SIDE = 720;

/**
 * A smaller JPEG copy of a photo as a data URL, so a post with a photo fits
 * in this device's storage. Resolves undefined when the browser can't read
 * the photo.
 */
export async function shrinkPhoto(
  photo: Blob,
  maxSide = POST_PHOTO_MAX_SIDE,
): Promise<string | undefined> {
  try {
    const bitmap = await createImageBitmap(photo, { imageOrientation: 'from-image' });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return undefined;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const url = canvas.toDataURL('image/jpeg', 0.8);
    return url.startsWith('data:image/jpeg') ? url : undefined;
  } catch {
    return undefined;
  }
}
