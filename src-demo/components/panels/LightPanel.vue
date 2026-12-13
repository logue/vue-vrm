<script setup lang="ts">
  import { computed } from 'vue';

  import type { DirectionalLightOptions, LightOptions, Vec3, VrmSceneState } from '@/index';

  import ColorField from '../ColorField.vue';
  import KeyValueList, { type KeyValueRow } from '../KeyValueList.vue';
  import PanelSection from '../PanelSection.vue';
  import SliderField from '../SliderField.vue';
  import { formatValue } from '../../utils/format';

  import BrightnessContrast16 from '@carbon/icons/es/brightness-contrast/16.js';
  import ColorPalette16 from '@carbon/icons/es/color-palette/16.js';
  import Light16 from '@carbon/icons/es/light/16.js';
  import Location16 from '@carbon/icons/es/location/16.js';
  import Reset16 from '@carbon/icons/es/reset/16.js';
  import Sun16 from '@carbon/icons/es/sun/16.js';
  import Table16 from '@carbon/icons/es/table/16.js';

  /** Ambient / directional light controls and the current light state. */
  const ambient = defineModel<LightOptions>('ambient', { required: true });
  const directional = defineModel<DirectionalLightOptions>('directional', { required: true });

  const props = defineProps<{ scene?: VrmSceneState }>();
  const emit = defineEmits<{ reset: [] }>();

  const AXES = ['X', 'Y', 'Z'] as const;

  function setPosition(axis: number, value: number): void {
    const position: Vec3 = [...directional.value.position];
    position[axis] = value;
    directional.value = { ...directional.value, position };
  }

  function rows(record: Record<string, unknown>): KeyValueRow[] {
    return Object.entries(record).map(([key, value]) => ({
      key,
      value: formatValue(value),
      color: key === 'color' ? String(value) : undefined
    }));
  }

  const ambientRows = computed(() => (props.scene ? rows(props.scene.ambientLight) : []));
  const directionalRows = computed(() => (props.scene ? rows(props.scene.directionalLight) : []));
</script>

<template>
  <cds-stack gap="7">
    <PanelSection title="Ambient light" :icon="Light16">
      <ColorField
        label="Color"
        :icon="ColorPalette16"
        :model-value="ambient.color"
        @update:model-value="ambient = { ...ambient, color: $event }"
      />
      <SliderField
        label="Intensity"
        :icon="BrightnessContrast16"
        :min="0"
        :max="3"
        :step="0.01"
        :model-value="ambient.intensity"
        @update:model-value="ambient = { ...ambient, intensity: $event }"
      />
    </PanelSection>

    <PanelSection title="Directional light" :icon="Sun16">
      <ColorField
        label="Color"
        :icon="ColorPalette16"
        :model-value="directional.color"
        @update:model-value="directional = { ...directional, color: $event }"
      />
      <SliderField
        label="Intensity"
        :icon="BrightnessContrast16"
        :min="0"
        :max="5"
        :step="0.01"
        :model-value="directional.intensity"
        @update:model-value="directional = { ...directional, intensity: $event }"
      />
      <SliderField
        v-for="(axis, index) in AXES"
        :key="axis"
        :label="`Position ${axis}`"
        :icon="Location16"
        :min="-5"
        :max="5"
        :step="0.1"
        :model-value="directional.position[index] ?? 0"
        @update:model-value="setPosition(index, $event)"
      />
    </PanelSection>

    <cds-button kind="tertiary" size="sm" @click="emit('reset')">
      Reset lights
      <cds-icon slot="icon" :icon="Reset16" />
    </cds-button>

    <PanelSection title="Light state" :icon="Table16">
      <p v-if="!scene" class="light-panel__empty">Renderer is not ready.</p>
      <template v-else>
        <div>
          <h4 class="light-panel__subtitle">Ambient light</h4>
          <KeyValueList title="Ambient light" :rows="ambientRows" />
        </div>
        <div>
          <h4 class="light-panel__subtitle">Directional light</h4>
          <KeyValueList title="Directional light" :rows="directionalRows" />
        </div>
      </template>
    </PanelSection>
  </cds-stack>
</template>

<style lang="scss" scoped>
  @use '@carbon/styles/scss/type';

  .light-panel__subtitle {
    @include type.type-style('heading-compact-01');

    margin-block-end: var(--cds-spacing-03);
  }

  .light-panel__empty {
    @include type.type-style('body-compact-01');

    color: var(--cds-text-secondary);
  }
</style>
