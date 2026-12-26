import { describe, expect, it } from 'rstack/test';

import { makeVrmGlb, THUMBNAIL_BYTES } from '@/__tests__/makeVrmGlb';
import { extractThumbnail } from '@/utils/extractThumbnail';

describe('extractThumbnail', () => {
  it('should return the embedded image and the model name', () => {
    const image = extractThumbnail(makeVrmGlb());

    expect(image?.name).toBe('Sample');
    expect(image?.blob.type).toBe('image/png');
    expect(image?.blob.size).toBe(THUMBNAIL_BYTES.length);
  });

  it('should return undefined when the model has no thumbnail', () => {
    expect(extractThumbnail(makeVrmGlb({ thumbnailImage: undefined }))).toBeUndefined();
  });

  it('should return undefined when the image does not exist', () => {
    expect(extractThumbnail(makeVrmGlb({ thumbnailImage: 5 }))).toBeUndefined();
  });

  it('should ignore formats other than PNG and JPEG', () => {
    expect(extractThumbnail(makeVrmGlb({ mimeType: 'image/svg+xml' }))).toBeUndefined();
  });

  it('should ignore images outside of the binary chunk', () => {
    expect(extractThumbnail(makeVrmGlb({ byteLength: 1000 }))).toBeUndefined();
  });

  it('should not throw on invalid files', () => {
    expect(extractThumbnail(new ArrayBuffer(4))).toBeUndefined();
  });
});
