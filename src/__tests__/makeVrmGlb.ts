import { CHUNK_TYPE_BIN, CHUNK_TYPE_JSON, GLB_MAGIC, GLB_VERSION } from '@/helpers/constant';

/** Stand-in for the encoded thumbnail. It is never decoded in tests. */
export const THUMBNAIL_BYTES = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);

type GlbOptions = { thumbnailImage?: number; mimeType?: string; byteLength?: number };

/** Build a minimal VRM 1.0 GLB (metadata and one image, no meshes). */
export function makeVrmGlb(options: GlbOptions = {}): ArrayBuffer {
  const { thumbnailImage, mimeType, byteLength } = {
    thumbnailImage: 0,
    mimeType: 'image/png',
    byteLength: THUMBNAIL_BYTES.length,
    ...options
  };
  const json = JSON.stringify({
    extensions: { VRMC_vrm: { meta: { name: 'Sample', thumbnailImage } } },
    images: [{ bufferView: 0, mimeType }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength }]
  });
  // Chunks are aligned to 4 bytes; the JSON chunk is padded with spaces.
  const jsonBytes = new TextEncoder().encode(json.padEnd(Math.ceil(json.length / 4) * 4));

  const binStart = 20 + jsonBytes.length;
  const buffer = new ArrayBuffer(binStart + 8 + THUMBNAIL_BYTES.length);
  const view = new DataView(buffer);
  view.setUint32(0, GLB_MAGIC, true);
  view.setUint32(4, GLB_VERSION, true);
  view.setUint32(8, buffer.byteLength, true);
  view.setUint32(12, jsonBytes.length, true);
  view.setUint32(16, CHUNK_TYPE_JSON, true);
  new Uint8Array(buffer, 20).set(jsonBytes);
  view.setUint32(binStart, THUMBNAIL_BYTES.length, true);
  view.setUint32(binStart + 4, CHUNK_TYPE_BIN, true);
  new Uint8Array(buffer, binStart + 8).set(THUMBNAIL_BYTES);
  return buffer;
}
