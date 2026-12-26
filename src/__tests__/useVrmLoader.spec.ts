import { describe, expect, rs, test } from 'rstack/test';

import { type GLTF, GLTFLoader, type GLTFParser } from 'three/addons/loaders/GLTFLoader.js';

import type { VRMLoaderPlugin } from '@pixiv/three-vrm';

import { makeVrmGlb } from '@/__tests__/makeVrmGlb';
import { loadVrm } from '@/composables/useVrmLoader';
import { GLB_MAGIC, GLB_VERSION, CHUNK_TYPE_JSON } from '@/helpers/constant';

const tooSmallRegex = /too small/;
const vrm0xRegex = /VRM 0\.x/;
const magicRegex = /magic/;

describe('loadVrm - input validation', () => {
  test('rejects buffers that are too small to be GLB', async () => {
    await expect(loadVrm(new ArrayBuffer(4))).rejects.toThrow(tooSmallRegex);
  });

  test('rejects GLB with VRM 0.x extension only', async () => {
    const json = JSON.stringify({ extensions: { VRM: {} } });
    const jsonBytes = new TextEncoder().encode(json);
    const padding = (4 - (jsonBytes.length % 4)) % 4;
    const totalJsonLength = jsonBytes.length + padding;
    const buffer = new ArrayBuffer(12 + 8 + totalJsonLength);
    const view = new DataView(buffer);
    view.setUint32(0, GLB_MAGIC, true);
    view.setUint32(4, GLB_VERSION, true);
    view.setUint32(8, buffer.byteLength, true);
    view.setUint32(12, totalJsonLength, true);
    view.setUint32(16, CHUNK_TYPE_JSON, true);
    new Uint8Array(buffer, 20, jsonBytes.length).set(jsonBytes);
    for (let index = 0; index < padding; index++) {
      view.setUint8(20 + jsonBytes.length + index, 0x20);
    }
    await expect(loadVrm(buffer)).rejects.toThrow(vrm0xRegex);
  });

  test('rejects GLB with wrong magic bytes', async () => {
    const buffer = new ArrayBuffer(24);
    const view = new DataView(buffer);
    view.setUint32(0, 0xde_ad_be_ef, true); // intentionally not GLB_MAGIC
    view.setUint32(4, GLB_VERSION, true);
    view.setUint32(8, 24, true);
    view.setUint32(12, 4, true);
    view.setUint32(16, CHUNK_TYPE_JSON, true);
    await expect(loadVrm(buffer)).rejects.toThrow(magicRegex);
  });
});

describe('loadVrm - thumbnail', () => {
  test('asks three-vrm to load the thumbnail', async () => {
    const register = rs.spyOn(GLTFLoader.prototype, 'register');
    rs.spyOn(GLTFLoader.prototype, 'parseAsync').mockResolvedValue({ userData: {} } as GLTF);
    await expect(loadVrm(makeVrmGlb())).rejects.toThrow('Failed to extract VRM');

    // GLTFLoader registers its own plugins first.
    const plugin = register.mock.calls.at(-1)?.[0]({ json: {} } as GLTFParser) as VRMLoaderPlugin;
    expect(plugin.metaPlugin.needThumbnailImage).toBe(true);
  });
});
