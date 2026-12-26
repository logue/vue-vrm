import { Box3, MathUtils, Vector3 } from 'three';

import type { Vec3 } from '@/index';
import type { VRM } from '@pixiv/three-vrm';

/** `VrmCanvas` camera props that frame the head and chest. */
export type BustUpCamera = { offset: Vec3; lookAt: Vec3; distance: number };

/** Half of the visible height, relative to the distance between the chest and the head bone. */
const HALF_HEIGHT_RATIO = 1.1;

/**
 * Compute the camera props for a bust-up shot of a model.
 * Based on the bones, so it fits models of any height.
 *
 * @param vrm The loaded model.
 * @param fov The vertical field of view in degrees.
 * @returns The camera props, or `undefined` when the model lacks the bones.
 */
export function bustUpCamera(vrm: VRM, fov: number): BustUpCamera | undefined {
  const headBone = vrm.humanoid.getRawBoneNode('head');
  // `upperChest` and `chest` are optional in VRM; `spine` is required.
  const chestBone = vrm.humanoid.getRawBoneNode('chest') ?? vrm.humanoid.getRawBoneNode('spine');
  if (!(headBone && chestBone)) return undefined;

  const head = headBone.getWorldPosition(new Vector3());
  const chest = chestBone.getWorldPosition(new Vector3());
  const halfHeight = head.distanceTo(chest) * HALF_HEIGHT_RATIO;

  // `cameraOffset` is relative to the center of the model.
  const center = new Box3().setFromObject(vrm.scene).getCenter(new Vector3());
  return {
    offset: head.clone().sub(center).toArray(),
    lookAt: head.toArray(),
    distance: halfHeight / Math.tan(MathUtils.degToRad(fov) / 2)
  };
}
