/* eslint-disable @typescript-eslint/unbound-method -- Testing Library helpers and saved URL functions do not use `this`. */
import { afterEach, beforeEach, describe, expect, it, rs } from 'rstack/test';

import { fireEvent, render as mount } from '@testing-library/vue';
import * as actualThree from 'three' with { rstest: 'importActual' };
import { nextTick } from 'vue';

import type { VRM } from '@pixiv/three-vrm';

import { makeVrmGlb } from '@/__tests__/makeVrmGlb';
import VrmCanvas from '@/components/VrmCanvas';

/** Tests for the `showThumbnail` prop. The renderer and the model loader are replaced with fakes. */

type Pending = { resolve: (vrm: VRM) => void; reject: (error: Error) => void };

const { loads, loop, FakeRenderer } = rs.hoisted(() => {
  const loads: Pending[] = [];
  const loop: { frame?: (timestamp: number) => void; draws: number } = { draws: 0 };

  class FakeRenderer {
    setSize = (): void => undefined;
    setClearColor = (): void => undefined;
    setPixelRatio = (): void => undefined;
    getPixelRatio = (): number => 1;
    dispose = (): void => undefined;
    render = (): void => {
      loop.draws++;
    };
    setAnimationLoop = (callback: ((timestamp: number) => void) | null): void => {
      loop.frame = callback ?? undefined;
    };
  }
  return { loads, loop, FakeRenderer };
});

rs.mock('three', () => ({ ...actualThree, WebGLRenderer: FakeRenderer }));

rs.mock('@/composables/useVrmLoader', () => ({
  loadVrm: () =>
    new Promise<VRM>((resolve, reject) => {
      loads.push({ resolve, reject });
    }),
  autoPositionY: rs.fn(),
  disposeVrm: rs.fn()
}));

const update = rs.fn();
const fakeVrm = () => ({ scene: new actualThree.Group(), update }) as unknown as VRM;

/** Let pending promises and Vue's render queue finish. */
async function flush(): Promise<void> {
  for (let index = 0; index < 5; index++) await nextTick();
}

async function setup(props: Record<string, unknown> = {}) {
  const result = mount(VrmCanvas, { props: { modelData: makeVrmGlb(), ...props } });
  await flush();
  const image = () => result.container.querySelector('img');
  return {
    ...result,
    image,
    /** Report the thumbnail as loaded and wait until it is painted, then the model is parsed. */
    paint: async () => {
      const element = image();
      if (!element) throw new Error('thumbnail was not rendered');
      await fireEvent.load(element);
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await flush();
    },
    canvas: () => result.container.querySelector('canvas')
  };
}

describe('VrmCanvas thumbnail', () => {
  let urls = 0;
  const revoked: string[] = [];
  const { createObjectURL, revokeObjectURL } = URL;

  beforeEach(() => {
    loads.length = 0;
    revoked.length = 0;
    urls = 0;
    loop.draws = 0;
    update.mockClear();
    // jsdom does not implement object URLs.
    URL.createObjectURL = () => `blob:${String(++urls)}`;
    URL.revokeObjectURL = url => {
      revoked.push(url);
    };
  });

  afterEach(() => {
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  });

  it('should show the thumbnail until the avatar is ready by default', async () => {
    const { image, canvas, paint } = await setup();
    expect(image()?.getAttribute('src')).toBe('blob:1');
    expect(image()?.getAttribute('alt')).toBe('Sample');
    expect(canvas()?.style.visibility).toBe('hidden');

    // Parsing blocks the main thread, so it starts after the thumbnail is on screen.
    expect(loads).toHaveLength(0);
    await paint();
    expect(loads).toHaveLength(1);

    loads[0]?.resolve(fakeVrm());
    await flush();
    // Still shown: the avatar has not been drawn yet.
    expect(image()).not.toBeNull();
    loop.frame?.(performance.now());
    await flush();
    expect(image()).toBeNull();
    expect(canvas()?.style.visibility).toBe('');
  });

  it('should hide the thumbnail when the model fails to load', async () => {
    const { image, paint } = await setup();
    await paint();
    loads[0]?.reject(new Error('broken'));
    await flush();
    expect(image()).toBeNull();
  });

  it('should show nothing for models without a thumbnail', async () => {
    const modelData = makeVrmGlb({ thumbnailImage: undefined });
    const { image, canvas } = await setup({ modelData, showThumbnail: 'always' });
    expect(image()).toBeNull();
    expect(canvas()?.style.visibility).toBe('');
    // Nothing to wait for.
    expect(loads).toHaveLength(1);

    loop.frame?.(performance.now());
    expect(loop.draws).toBe(1);
  });

  it('should not show the thumbnail with "never"', async () => {
    const { image } = await setup({ showThumbnail: 'never' });
    expect(image()).toBeNull();
    expect(urls).toBe(0);
  });

  it('should switch between "never" and "always" without showing it while loading', async () => {
    const { image, rerender } = await setup({ showThumbnail: 'never' });
    // The model is parsed right away, with no thumbnail before the first draw.
    expect(loads).toHaveLength(1);
    loads[0]?.resolve(fakeVrm());
    await flush();
    expect(image()).toBeNull();

    await rerender({ showThumbnail: 'always' });
    expect(image()?.getAttribute('src')).toBe('blob:1');

    await rerender({ showThumbnail: 'never' });
    expect(image()).toBeNull();
    expect(revoked).toEqual(['blob:1']);
    loop.frame?.(performance.now());
    expect(loop.draws).toBe(1);
    expect(loads).toHaveLength(1);
  });

  it('should replace the avatar and stop drawing it with "always"', async () => {
    const { image, paint, rerender } = await setup();
    await paint();
    loads[0]?.resolve(fakeVrm());
    await flush();
    loop.frame?.(performance.now());
    expect([loop.draws, update.mock.calls.length]).toEqual([1, 1]);

    await rerender({ showThumbnail: 'always' });
    expect(image()).not.toBeNull();
    loop.frame?.(performance.now());
    expect([loop.draws, update.mock.calls.length]).toEqual([1, 1]);

    await rerender({ showThumbnail: 'loading' });
    expect(image()).toBeNull();
    loop.frame?.(performance.now());
    expect([loop.draws, update.mock.calls.length]).toEqual([2, 2]);
    // Switching the mode does not reload the model.
    expect(loads).toHaveLength(1);
  });

  it('should fall back to the avatar when the image cannot be decoded', async () => {
    const { image } = await setup({ showThumbnail: 'always' });
    const element = image();
    if (!element) throw new Error('thumbnail was not rendered');
    await fireEvent.error(element);
    await flush();
    expect(image()).toBeNull();
    expect(loads).toHaveLength(1);

    loop.frame?.(performance.now());
    expect(loop.draws).toBe(1);
  });

  it('should show the new thumbnail and revoke the old one when the model is replaced', async () => {
    const { image, paint, rerender, unmount } = await setup();
    await paint();
    loads[0]?.resolve(fakeVrm());
    await flush();

    await rerender({ modelData: makeVrmGlb() });
    expect(image()?.getAttribute('src')).toBe('blob:2');
    expect(revoked).toEqual(['blob:1']);

    unmount();
    await flush();
    expect(revoked).toEqual(['blob:1', 'blob:2']);
    // The replacement was still waiting for its thumbnail, so it is never parsed.
    expect(loads).toHaveLength(1);
  });
});
