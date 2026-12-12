import { describe, expect, it } from '@rstest/core';

import type { VRM0Meta, VRM1Meta } from '@pixiv/three-vrm';
import type { Texture } from 'three';

import { toVrmMeta } from '@/utils/vrmMeta';

describe('toVrmMeta', () => {
  it('should copy VRM 1.0 meta and replace thumbnailImage with thumbnail', () => {
    const authors = ['Alice', 'Bob'];
    const meta: VRM1Meta = {
      metaVersion: '1',
      name: 'Sample',
      version: '1.0',
      authors,
      licenseUrl: 'https://vrm.dev/licenses/1.0/',
      avatarPermission: 'everyone',
      commercialUsage: 'personalNonProfit',
      allowRedistribution: false
    };
    const result = toVrmMeta(meta);

    expect(result).toEqual({ ...meta, thumbnail: undefined });
    expect(result).not.toHaveProperty('thumbnailImage');
    if (result.metaVersion !== '1') throw new Error('unexpected meta version');
    expect(result.authors).not.toBe(authors);
  });

  it('should copy VRM 0.x meta and replace texture with thumbnail', () => {
    const meta: VRM0Meta = {
      metaVersion: '0',
      title: 'Legacy',
      author: 'Carol',
      licenseName: 'CC_BY',
      allowedUserName: 'Everyone',
      texture: { image: undefined } as unknown as Texture
    };
    const result = toVrmMeta(meta);

    expect(result).not.toHaveProperty('texture');
    expect(result).toMatchObject({ metaVersion: '0', title: 'Legacy', author: 'Carol' });
    // Plain values only: survives a JSON round trip (undefined thumbnail is dropped).
    // eslint-disable-next-line unicorn/prefer-structured-clone
    expect(JSON.parse(JSON.stringify(result))).toEqual({ ...meta, texture: undefined });
  });

  it('should leave the thumbnail out when the image cannot be drawn', () => {
    const meta: VRM1Meta = {
      metaVersion: '1',
      name: 'No canvas',
      authors: [],
      licenseUrl: '',
      thumbnailImage: { width: 0, height: 0 } as HTMLImageElement
    };

    expect(toVrmMeta(meta).thumbnail).toBeUndefined();
  });
});
