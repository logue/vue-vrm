<script setup lang="ts">
  import { computed } from 'vue';

  import type { VrmCameraState } from '@/index';

  import { toggled } from '../../utils/carbonEvents';
  import { formatValue } from '../../utils/format';
  import KeyValueList, { type KeyValueRow } from '../KeyValueList.vue';
  import PanelSection from '../PanelSection.vue';

  import Reset16 from '@carbon/icons/es/reset/16.js';
  import Table16 from '@carbon/icons/es/table/16.js';
  import TouchInteraction16 from '@carbon/icons/es/touch--interaction/16.js';

  /** Switches for the orbit-control features. */
  export type CameraInteractionState = {
    enabled: boolean;
    rotate: boolean;
    pan: boolean;
    zoom: boolean;
    roll: boolean;
  };

  const interaction = defineModel<CameraInteractionState>({ required: true });

  const props = defineProps<{ state?: VrmCameraState }>();
  const emit = defineEmits<{ reset: [] }>();

  const rows = computed<KeyValueRow[]>(() =>
    Object.entries(props.state ?? {}).map(([key, value]) => ({ key, value: formatValue(value) }))
  );

  const options: { key: Exclude<keyof CameraInteractionState, 'enabled'>; label: string }[] = [
    { key: 'rotate', label: 'Orbit rotate (drag)' },
    { key: 'pan', label: 'Pan (right drag / Ctrl + drag)' },
    { key: 'zoom', label: 'Zoom (mouse wheel)' },
    { key: 'roll', label: 'Roll (focus canvas, then Q / E)' }
  ];

  function set(key: keyof CameraInteractionState, event: Event): void {
    interaction.value = { ...interaction.value, [key]: toggled(event) };
  }
</script>

<template>
  <cds-stack gap="7">
    <PanelSection title="Interaction" :icon="TouchInteraction16">
      <cds-toggle
        label-text="Enable interaction"
        :toggled="interaction.enabled"
        @cds-toggle-changed="set('enabled', $event)"
      />
      <cds-toggle
        v-for="option in options"
        :key="option.key"
        :label-text="option.label"
        :disabled="!interaction.enabled"
        :toggled="interaction[option.key]"
        @cds-toggle-changed="set(option.key, $event)"
      />
      <cds-button kind="tertiary" size="sm" @click="emit('reset')">
        Reset camera
        <cds-icon slot="icon" :icon="Reset16" />
      </cds-button>
    </PanelSection>

    <PanelSection title="Camera state" :icon="Table16">
      <p v-if="!state" class="camera-panel__empty">Renderer is not ready.</p>
      <KeyValueList v-else title="Camera state" :rows="rows" />
    </PanelSection>
  </cds-stack>
</template>

<style lang="scss" scoped>
  @use '@carbon/styles/scss/type';

  .camera-panel__empty {
    @include type.type-style('body-compact-01');

    color: var(--cds-text-secondary);
  }
</style>
