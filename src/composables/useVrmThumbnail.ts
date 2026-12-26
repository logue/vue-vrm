import { computed, type ComputedRef, shallowRef, watch } from 'vue';

import type { VrmThumbnailMode, VrmThumbnailView } from '@/types/VrmThumbnailTypes';

import { extractThumbnail } from '@/utils/extractThumbnail';

/** Longest time (ms) the model waits for its thumbnail, e.g. in a background tab without frames. */
const PAINT_TIMEOUT = 500;

/** Reactive getters used by {@link useVrmThumbnail}. */
export type VrmThumbnailOptions = {
  modelData: () => ArrayBuffer | undefined;
  mode: () => VrmThumbnailMode;
  /** Whether the current model has finished loading or failed. */
  isSettled: () => boolean;
};

/**
 * Decide whether the model's embedded thumbnail is shown, and own its object URL.
 *
 * @param options Reactive getters for the model, the display mode, and the loading state.
 */
export function useVrmThumbnail(options: VrmThumbnailOptions): {
  /** The thumbnail to show now, or `undefined` to show the canvas. */
  thumbnail: ComputedRef<VrmThumbnailView | undefined>;
  /** Read the thumbnail of the current model. Call on mount (object URLs need a browser). */
  init: () => void;
  /**
   * Resolves once the thumbnail is on screen (or after a short timeout).
   * Returns `undefined` when no thumbnail is shown, so there is nothing to wait for.
   */
  whenPainted: () => Promise<void> | undefined;
  /** Call when the thumbnail image has loaded. */
  handleLoad: () => void;
  /** Drop the thumbnail and revoke its URL. */
  dispose: () => void;
} {
  const view = shallowRef<VrmThumbnailView>();

  /** Settles the promise returned by the last `whenPainted()` call. */
  let resolvePainted: (() => void) | undefined;

  function dispose(): void {
    resolvePainted?.();
    if (view.value) URL.revokeObjectURL(view.value.src);
    view.value = undefined;
  }

  function init(): void {
    dispose();
    const buffer = options.modelData();
    if (!buffer || options.mode() === 'never') return;
    const image = extractThumbnail(buffer);
    if (image) view.value = { src: URL.createObjectURL(image.blob), alt: image.name };
  }

  watch([options.modelData, () => options.mode() === 'never'], init);

  const thumbnail = computed(() => {
    const mode = options.mode();
    const visible = mode === 'always' || (mode === 'loading' && !options.isSettled());
    return visible ? view.value : undefined;
  });

  function whenPainted(): Promise<void> | undefined {
    if (!thumbnail.value) return undefined;
    return new Promise(resolve => {
      const timeout = setTimeout(resolve, PAINT_TIMEOUT);
      resolvePainted = () => {
        clearTimeout(timeout);
        resolve();
      };
    });
  }

  function handleLoad(): void {
    // The first callback runs before the image is painted, the second one after.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolvePainted?.());
    });
  }

  return { thumbnail, init, whenPainted, handleLoad, dispose };
}
