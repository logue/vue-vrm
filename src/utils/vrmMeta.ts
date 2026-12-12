import type { VrmMeta } from '@/types/VrmMeta';
import type { VRMMeta } from '@pixiv/three-vrm';

/** Converted thumbnails, keyed by their source image, so repeated calls skip the canvas work. */
const thumbnailCache: WeakMap<object, string | undefined> = new WeakMap();

/** Draw a decoded image (HTMLImageElement, ImageBitmap, canvas, …) onto a canvas and return a PNG data URL. */
function imageToDataUrl(image: unknown): string | undefined {
  if (!(image && typeof image === 'object')) return undefined;
  if (thumbnailCache.has(image)) return thumbnailCache.get(image);

  let url: string | undefined;
  const { width, height } = image as { width?: number; height?: number };
  if (typeof document !== 'undefined' && width && height) {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(image as CanvasImageSource, 0, 0);
        url = canvas.toDataURL('image/png');
      }
    } catch {
      // Unsupported image source, or a tainted canvas: leave the thumbnail out.
    }
  }
  thumbnailCache.set(image, url);
  return url;
}

/**
 * Convert three-vrm's meta into a plain, JSON-safe {@link VrmMeta}:
 * the thumbnail object is replaced by a data URL and arrays are copied.
 */
export function toVrmMeta(meta: VRMMeta): VrmMeta {
  if (meta.metaVersion === '0') {
    const { texture, ...rest } = meta;
    return { ...rest, thumbnail: imageToDataUrl(texture?.image) };
  }
  const { thumbnailImage, authors, references, ...rest } = meta;
  return {
    ...rest,
    authors: [...authors],
    ...(references ? { references: [...references] } : {}),
    thumbnail: imageToDataUrl(thumbnailImage)
  };
}
