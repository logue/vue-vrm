<script setup lang="ts">
  import { droppedFile, toggled } from '../../utils/carbonEvents';
  import PanelSection from '../PanelSection.vue';

  import DocumentImport16 from '@carbon/icons/es/document--import/16.js';
  import ModelAlt16 from '@carbon/icons/es/model--alt/16.js';
  import Pedestrian16 from '@carbon/icons/es/pedestrian/16.js';
  import View16 from '@carbon/icons/es/view/16.js';

  /** Model / animation files and canvas display options. */
  const showGrid = defineModel<boolean>('showGrid', { required: true });
  const bgTransparent = defineModel<boolean>('bgTransparent', { required: true });
  const thumbnailOnly = defineModel<boolean>('thumbnailOnly', { required: true });

  const emit = defineEmits<{
    'model-file': [buffer: ArrayBuffer];
    'animation-file': [buffer: ArrayBuffer];
    'load-sample': [];
  }>();

  async function onModelFile(event: Event): Promise<void> {
    const buffer = await droppedFile(event);
    if (buffer) emit('model-file', buffer);
  }

  async function onAnimationFile(event: Event): Promise<void> {
    const buffer = await droppedFile(event);
    if (buffer) emit('animation-file', buffer);
  }
</script>

<template>
  <cds-stack gap="7">
    <PanelSection title="Model" :icon="ModelAlt16">
      <p>Load your own VRM file, or click "Load sample VRM" to use the bundled sample.</p>
      <cds-file-uploader label-title="VRM file">
        <cds-file-uploader-drop-container
          slot="drop-container"
          accept=".vrm .glb"
          @cds-file-uploader-drop-container-changed="onModelFile"
        >
          Drag and drop a VRM file here or click to upload
        </cds-file-uploader-drop-container>
      </cds-file-uploader>
      <cds-button kind="secondary" size="sm" @click="emit('load-sample')">
        Load sample VRM
        <cds-icon slot="icon" :icon="DocumentImport16" />
      </cds-button>
    </PanelSection>

    <PanelSection title="Animation" :icon="Pedestrian16">
      <cds-file-uploader label-title="VRMA (VRM Animation) file">
        <span slot="label-description">
          Due to licensing restrictions, a VRMA file is not bundled. Download one from
          <a href="https://vroid.booth.pm/items/5512385" target="_blank" rel="noopener noreferrer">
            BOOTH
          </a>
          and load it yourself.
        </span>
        <cds-file-uploader-drop-container
          slot="drop-container"
          accept=".vrma .glb"
          @cds-file-uploader-drop-container-changed="onAnimationFile"
        >
          Drag and drop a VRMA file here or click to upload
        </cds-file-uploader-drop-container>
      </cds-file-uploader>
    </PanelSection>

    <PanelSection title="Display" :icon="View16">
      <cds-toggle
        label-text="Show grid"
        :toggled="showGrid"
        @cds-toggle-changed="showGrid = toggled($event)"
      />
      <cds-toggle
        label-text="Transparent background"
        :toggled="bgTransparent"
        @cds-toggle-changed="bgTransparent = toggled($event)"
      />
      <cds-toggle
        label-text="Show thumbnail instead of the avatar"
        :toggled="thumbnailOnly"
        @cds-toggle-changed="thumbnailOnly = toggled($event)"
      />
    </PanelSection>
  </cds-stack>
</template>
