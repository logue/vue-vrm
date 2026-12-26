/** Accepted values of the `showThumbnail` prop. */
export const VRM_THUMBNAIL_MODES = ['loading', 'always', 'never'] as const;

/**
 * When the thumbnail embedded in the VRM file is shown over the canvas.
 *
 * - `'loading'`: until the avatar is ready (default).
 * - `'always'`: instead of the avatar, which is neither updated nor drawn meanwhile.
 * - `'never'`: not at all.
 */
export type VrmThumbnailMode = (typeof VRM_THUMBNAIL_MODES)[number];

/** Image embedded in a VRM file, before it is decoded. */
export type VrmThumbnailImage = {
  /** The encoded (PNG or JPEG) image. */
  blob: Blob;
  /** Name of the model, used as the alternative text. */
  name: string;
};

/** Thumbnail to render over the canvas. */
export type VrmThumbnailView = {
  /** Object URL of the image. */
  src: string;
  /** Alternative text. */
  alt: string;
};
