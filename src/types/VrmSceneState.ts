import type { Vec3 } from '@/types/VrmCanvasOptions';

/** Snapshot of the camera, returned by `getCameraState()`. Vectors are plain `[x, y, z]` arrays in world space. */
export type VrmCameraState = {
  /** Camera position. */
  position: Vec3;
  /** Camera rotation as Euler angles in radians (order `XYZ`). */
  rotation: Vec3;
  /** Camera rotation as a quaternion `[x, y, z, w]`. */
  quaternion: [number, number, number, number];
  /** Camera up vector. */
  up: Vec3;
  /** The point the camera is looking at (the orbit target when interaction is enabled). */
  lookAt: Vec3;
  /** Distance between `position` and `lookAt`. */
  distance: number;
  /** Vertical field of view in degrees. */
  fov: number;
  /** Near clipping plane distance. */
  near: number;
  /** Far clipping plane distance. */
  far: number;
  /** Aspect ratio (width / height) of the viewport. */
  aspect: number;
};

/** Snapshot of the ambient light. */
export type VrmAmbientLightState = {
  /** Light color as a `#rrggbb` string. */
  color: string;
  /** Light intensity. */
  intensity: number;
};

/** Snapshot of the directional light. */
export type VrmDirectionalLightState = VrmAmbientLightState & {
  /** Light position. */
  position: Vec3;
  /** The point the light shines toward. */
  target: Vec3;
};

/** Snapshot of the lights in the scene, returned by `getSceneState()`. Safe to `JSON.stringify`. */
export type VrmSceneState = {
  ambientLight: VrmAmbientLightState;
  directionalLight: VrmDirectionalLightState;
};
