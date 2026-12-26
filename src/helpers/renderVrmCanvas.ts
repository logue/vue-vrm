import { h, type VNode } from 'vue';

import type { useVrmCanvas } from '@/composables/useVrmCanvas';

/**
 * Render the `VrmCanvas` markup. Shared by the Vue component and the Web Component.
 *
 * ```html
 * <figure ref="container" :style="containerStyle">
 *   <canvas ref="canvas" :tabindex="tabindex" @keydown="handleCanvasKeydown" @pointerdown="canvas.focus()" />
 *   <img v-if="thumbnail" class="vrm-canvas__thumbnail" part="thumbnail" :src="thumbnail.src" :alt="thumbnail.alt" />
 *   <figcaption v-if="caption" class="vrm-canvas__caption" part="caption">{{ caption }}</figcaption>
 * </figure>
 * ```
 *
 * @param api - The object returned by `useVrmCanvas`.
 */
export function renderVrmCanvas(api: ReturnType<typeof useVrmCanvas>): VNode {
  const caption = api.caption.value;
  const thumbnail = api.thumbnail.value;
  return h(
    'figure',
    {
      ref: api.container,
      style: [{ position: 'relative', margin: '0', overflow: 'hidden' }, api.containerStyle.value]
    },
    [
      h('canvas', {
        ref: api.canvas,
        tabindex: api.tabindex.value,
        style: {
          display: 'block',
          width: '100%',
          height: '100%',
          // Keeps the last frame from showing around or through the thumbnail.
          visibility: thumbnail ? 'hidden' : undefined
        },
        onKeydown: api.handleCanvasKeydown,
        onPointerdown: () => api.canvas.value?.focus()
      }),
      thumbnail
        ? h('img', {
            class: 'vrm-canvas__thumbnail',
            part: 'thumbnail',
            src: thumbnail.src,
            alt: thumbnail.alt,
            style: {
              position: 'absolute',
              inset: '0',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              background: api.thumbnailBackground.value
            },
            onLoad: api.handleThumbnailLoad,
            onError: api.handleThumbnailError
          })
        : undefined,
      caption
        ? h(
            'figcaption',
            {
              class: 'vrm-canvas__caption',
              part: 'caption',
              style: {
                position: 'absolute',
                insetInline: '0',
                bottom: '0',
                margin: '0',
                padding: '0.25em 0.5em',
                background: 'rgba(0, 0, 0, 0.5)',
                color: '#fff',
                textAlign: 'center'
              }
            },
            caption
          )
        : undefined
    ]
  );
}
