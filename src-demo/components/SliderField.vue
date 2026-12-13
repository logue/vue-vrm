<script setup lang="ts">
  import type CDSIcon from '@carbon/web-components/es/components/icon/icon.js';

  import { sliderValue } from '../utils/carbonEvents';

  /** Carbon slider with a numeric input and an optional icon before its label. */
  defineProps<{ label: string; icon?: CDSIcon['icon']; min: number; max: number; step: number }>();

  const value = defineModel<number>({ required: true });
</script>

<template>
  <cds-slider
    :label-text="label"
    :min="min"
    :max="max"
    :step="step"
    :value="value"
    @cds-slider-changed="value = sliderValue($event)"
  >
    <span v-if="icon" slot="label-text" class="slider-field__label">
      <cds-icon :icon="icon" />
      {{ label }}
    </span>
    <cds-slider-input :aria-label="label" type="number" />
  </cds-slider>
</template>

<style scoped>
  .slider-field__label {
    display: inline-flex;
    align-items: center;
    gap: var(--cds-spacing-02);
  }
</style>
