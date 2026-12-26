<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';

  import VrmCanvas from '@/components/VrmCanvas';
  import type {
    AnimationData,
    CameraInteractionOptions,
    DirectionalLightOptions,
    LightOptions,
    VrmCanvasExposed,
    VrmCameraState,
    VrmExpressionNames,
    VrmMeta,
    VrmSceneState
  } from '@/index';

  import CameraPanel, { type CameraInteractionState } from './components/panels/CameraPanel.vue';
  import ExpressionPanel from './components/panels/ExpressionPanel.vue';
  import GeneralPanel from './components/panels/GeneralPanel.vue';
  import LightPanel from './components/panels/LightPanel.vue';
  import MetaInfo from './components/MetaInfo.vue';
  import { type BustUpCamera, bustUpCamera } from './utils/bustUp';

  import Document from '@carbon/icons/es/document/16.js';
  import FaceSatisfied from '@carbon/icons/es/face--satisfied/16.js';
  import Information from '@carbon/icons/es/information/16.js';
  import Light from '@carbon/icons/es/light/16.js';
  import Video from '@carbon/icons/es/video/16.js';

  const sampleVrmUrl = new URL('./assets/AvatarSample_A.vrm', import.meta.url).href;

  const tabs = [
    { value: 'general', icon: Document, label: 'General' },
    { value: 'camera', icon: Video, label: 'Camera Control' },
    { value: 'light', icon: Light, label: 'Lighting' },
    { value: 'expression', icon: FaceSatisfied, label: 'Expression' },
    { value: 'meta', icon: Information, label: 'Metadata' }
  ] as const;

  const modelData = ref<ArrayBuffer>();
  const animationData = ref<AnimationData>();
  const showGrid = ref(true);
  const bgTransparent = ref(false);
  const thumbnailOnly = ref(false);
  const isLoading = ref(false);
  const errorTitle = ref('Error');
  const errorMessage = ref<string>();
  const vrmCanvas = ref<VrmCanvasExposed>();

  const expressionNames = ref<VrmExpressionNames>({ preset: [], custom: [] });
  const autoBlink = ref(true);

  const interaction = ref<CameraInteractionState>({
    enabled: true,
    rotate: true,
    pan: true,
    zoom: true,
    roll: true
  });

  const cameraInteraction = computed<CameraInteractionOptions | undefined>(() =>
    interaction.value.enabled
      ? { ...interaction.value, minDistance: 0.5, maxDistance: 20 }
      : undefined
  );

  /** Light settings; same values as the VrmCanvas prop defaults. */
  const defaultAmbientLight = (): LightOptions => ({ color: '#ffffff', intensity: 0.5 });
  const defaultDirectionalLight = (): DirectionalLightOptions => ({
    color: '#ffffff',
    intensity: 1,
    position: [1, 1, 1]
  });
  const ambientLight = ref(defaultAmbientLight());
  const directionalLight = ref(defaultDirectionalLight());

  function resetLights(): void {
    ambientLight.value = defaultAmbientLight();
    directionalLight.value = defaultDirectionalLight();
  }

  /** Camera props of the bust-up shot; `undefined` frames the whole model. */
  const bustUp = ref<BustUpCamera>();

  function resetCamera(): void {
    bustUp.value = undefined;
    vrmCanvas.value?.resetCamera();
  }

  function moveToBustUp(): void {
    const vrm = vrmCanvas.value?.getVrm();
    const camera = vrmCanvas.value?.getCamera();
    if (!(vrm && camera)) return;
    // Undo roll and re-center on the current pose, which the offset is relative to.
    vrmCanvas.value?.resetCamera();
    bustUp.value = bustUpCamera(vrm, camera.fov);
  }

  const cameraState = ref<VrmCameraState>();
  const sceneState = ref<VrmSceneState>();
  const meta = ref<VrmMeta>();

  /** Refresh the camera / light dumps (called on camera / light / size changes). */
  function refreshSceneState(): void {
    cameraState.value = vrmCanvas.value?.getCameraState();
    sceneState.value = vrmCanvas.value?.getSceneState();
  }

  function onModelLoaded(): void {
    bustUp.value = undefined;
    isLoading.value = false;
    refreshSceneState();
    meta.value = vrmCanvas.value?.getMeta();
    expressionNames.value = vrmCanvas.value?.getExpressionNames() ?? { preset: [], custom: [] };
  }

  /** Show an error; the title says what failed (Carbon: notification titles name the problem). */
  function showError(title: string, error: unknown): void {
    isLoading.value = false;
    errorTitle.value = title;
    errorMessage.value = error instanceof Error ? error.message : String(error);
  }

  const onModelError = (error: Error): void => showError('Failed to load model', error);
  const onAnimationError = (error: Error): void => showError('Failed to load animation', error);
  const onRenderError = (error: Error): void => showError('Rendering failed', error);

  async function loadAvatarSample(): Promise<void> {
    errorMessage.value = undefined;
    isLoading.value = true;
    try {
      const response = await fetch(sampleVrmUrl);
      if (!response.ok) {
        throw new Error(`Failed to load sample VRM: ${String(response.status)}`);
      }
      modelData.value = await response.arrayBuffer();
    } catch (error) {
      onModelError(error instanceof Error ? error : new Error(String(error)));
    }
  }

  function onModelFile(buffer: ArrayBuffer): void {
    errorMessage.value = undefined;
    modelData.value = buffer;
  }

  function onAnimationFile(buffer: ArrayBuffer): void {
    errorMessage.value = undefined;
    animationData.value = buffer;
  }

  onMounted(loadAvatarSample);
</script>

<template>
  <!-- Carbon 2x Grid: stacked on sm/md, controls 6 + preview 10 columns from lg. -->
  <cds-grid class="demo-page" with-row-gap>
    <cds-column sm="4" md="8" lg="6">
      <!-- cds-tabs shows the panel named by each tab's `target` and hides the others. -->
      <cds-tabs value="general">
        <cds-tab
          v-for="tab in tabs"
          :id="`tab-${tab.value}`"
          :key="tab.value"
          :value="tab.value"
          :target="`panel-${tab.value}`"
        >
          <cds-icon :icon="tab.icon" />
          {{ tab.label }}
        </cds-tab>
      </cds-tabs>

      <div id="panel-general" class="demo-panel" role="tabpanel" aria-labelledby="tab-general">
        <GeneralPanel
          v-model:show-grid="showGrid"
          v-model:bg-transparent="bgTransparent"
          v-model:thumbnail-only="thumbnailOnly"
          @model-file="onModelFile"
          @animation-file="onAnimationFile"
          @load-sample="loadAvatarSample"
        />
      </div>
      <section
        id="panel-camera"
        class="demo-panel"
        hidden
        role="tabpanel"
        aria-labelledby="tab-camera"
      >
        <CameraPanel v-model="interaction" :state="cameraState" @reset="resetCamera" />
      </section>
      <section
        id="panel-light"
        class="demo-panel"
        hidden
        role="tabpanel"
        aria-labelledby="tab-light"
      >
        <LightPanel
          v-model:ambient="ambientLight"
          v-model:directional="directionalLight"
          :scene="sceneState"
          @reset="resetLights"
        />
      </section>
      <section
        id="panel-expression"
        class="demo-panel"
        hidden
        role="tabpanel"
        aria-labelledby="tab-expression"
      >
        <ExpressionPanel
          v-model:auto-blink="autoBlink"
          :names="expressionNames"
          @change="(name, weight) => vrmCanvas?.setExpression(name, weight)"
          @reset="vrmCanvas?.resetExpressions()"
          @bust-up="moveToBustUp"
        />
      </section>
      <section id="panel-meta" class="demo-panel" hidden role="tabpanel" aria-labelledby="tab-meta">
        <MetaInfo :meta="meta" />
      </section>
    </cds-column>

    <cds-column sm="4" md="8" lg="10">
      <cds-inline-notification
        v-if="errorMessage"
        :title="errorTitle"
        kind="error"
        :subtitle="errorMessage"
        hide-close-button
      />
      <cds-inline-loading v-if="isLoading" status="active">Loading…</cds-inline-loading>
      <VrmCanvas
        ref="vrmCanvas"
        width="100%"
        :model-data="modelData"
        :animation-data="animationData"
        :show-grid="showGrid"
        :bg-transparent="bgTransparent"
        :show-thumbnail="thumbnailOnly ? 'always' : 'loading'"
        :camera-distance="bustUp?.distance"
        :camera-offset="bustUp?.offset"
        :camera-look-at="bustUp?.lookAt"
        :camera-interaction="cameraInteraction"
        :auto-blink="autoBlink"
        :ambient-light="ambientLight"
        :directional-light="directionalLight"
        @model:loading="isLoading = true"
        @model:loaded="onModelLoaded"
        @model:error="onModelError"
        @animation:error="onAnimationError"
        @error="onRenderError"
        @renderer:ready="refreshSceneState"
        @resize="refreshSceneState"
        @camera:change="refreshSceneState"
        @camera:options-change="refreshSceneState"
        @light:ambient-change="refreshSceneState"
        @light:directional-change="refreshSceneState"
      />
    </cds-column>
  </cds-grid>
</template>

<style scoped>
  .demo-page {
    padding-block: var(--cds-spacing-05);
  }

  .demo-panel {
    padding-block: var(--cds-spacing-05);
  }
</style>
