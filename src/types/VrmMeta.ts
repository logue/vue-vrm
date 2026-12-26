import type { VRM0Meta, VRM1Meta } from '@pixiv/three-vrm';

/** Thumbnail field shared by both meta versions. */
type VrmMetaThumbnail = {
  /** The model's thumbnail as a PNG data URL, or `undefined` when the model has none. */
  thumbnail?: string;
};

/** VRM 0.x metadata. Same fields as three-vrm's `VRM0Meta`, with `texture` replaced by `thumbnail`. */
export type VrmMeta0 = Omit<VRM0Meta, 'texture'> & VrmMetaThumbnail;

/** VRM 1.0 metadata. Same fields as three-vrm's `VRM1Meta`, with `thumbnailImage` replaced by `thumbnail`. */
export type VrmMeta1 = Omit<VRM1Meta, 'thumbnailImage'> & VrmMetaThumbnail;

/**
 * Metadata of the loaded model (title, authors, license, …), returned by `getMeta()`.
 * Narrow on `metaVersion` (`'0'` or `'1'`): the two VRM versions use different fields.
 * Plain values only, so it is safe to `JSON.stringify`.
 */
export type VrmMeta = VrmMeta0 | VrmMeta1;
