import type { VrmThumbnailImage } from '@/types/VrmThumbnailTypes';

import { CHUNK_TYPE_BIN } from '@/helpers/constant';
import { parseGlbJson } from '@/utils/validateGlb';

/** The parts of the glTF JSON needed to find the thumbnail. */
type ThumbnailJson = {
  extensions?: { VRMC_vrm?: { meta?: { name?: string; thumbnailImage?: number } } };
  images?: { bufferView?: number; mimeType?: string }[];
  bufferViews?: { buffer?: number; byteOffset?: number; byteLength: number }[];
};

/** Formats the VRM 1.0 specification allows for the thumbnail. */
const IMAGE_TYPES = new Set(['image/png', 'image/jpeg']);

/**
 * Read the thumbnail of a VRM 1.0 file without parsing the model, so that it can be shown
 * while the model is still loading.
 *
 * @param buffer The GLB file as an ArrayBuffer.
 * @returns The encoded image, or `undefined` when the file has no usable thumbnail. Never throws:
 *   invalid files are reported by `loadVrm()`.
 */
export function extractThumbnail(buffer: ArrayBuffer): VrmThumbnailImage | undefined {
  try {
    const json = parseGlbJson(buffer) as ThumbnailJson;
    const meta = json.extensions?.VRMC_vrm?.meta;
    const image = json.images?.[meta?.thumbnailImage ?? -1];
    const bufferView = json.bufferViews?.[image?.bufferView ?? -1];
    if (!(image?.mimeType && IMAGE_TYPES.has(image.mimeType) && bufferView)) return undefined;
    // Buffer 0 is the BIN chunk; other buffers are external files.
    if (bufferView.buffer) return undefined;

    // The BIN chunk follows the JSON chunk: [length, type, data].
    const view = new DataView(buffer);
    const chunk = 20 + view.getUint32(12, true);
    if (view.getUint32(chunk + 4, true) !== CHUNK_TYPE_BIN) return undefined;
    const offset = bufferView.byteOffset ?? 0;
    if (offset + bufferView.byteLength > view.getUint32(chunk, true)) return undefined;

    const bytes = new Uint8Array(buffer, chunk + 8 + offset, bufferView.byteLength);
    return { blob: new Blob([bytes], { type: image.mimeType }), name: meta?.name ?? '' };
  } catch {
    return undefined;
  }
}
