<script setup lang="ts">
  import { useId } from 'vue';

  import type CDSIcon from '@carbon/web-components/es/components/icon/icon.js';

  /**
   * Color input. Carbon has no color picker component, so this wraps the native
   * `<input type="color">` and styles it like a Carbon field (label-01 label,
   * field background, bottom border, focus outline).
   */
  defineProps<{ label: string; icon?: CDSIcon['icon'] }>();

  const color = defineModel<string>({ required: true });
  const id = useId();
</script>

<template>
  <div class="color-field">
    <label class="color-field__label" :for="id">
      <cds-icon v-if="icon" :icon="icon" />
      {{ label }}
    </label>
    <div class="color-field__control">
      <input :id="id" v-model="color" class="color-field__input" type="color" />
      <code class="color-field__value">{{ color }}</code>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  @use '@carbon/styles/scss/type';

  .color-field__label {
    @include type.type-style('label-01');

    display: flex;
    align-items: center;
    gap: var(--cds-spacing-02);
    margin-block-end: var(--cds-spacing-03);
    color: var(--cds-text-secondary);
  }

  .color-field__control {
    display: flex;
    align-items: center;
    gap: var(--cds-spacing-04);
    inline-size: fit-content;
    padding-inline-end: var(--cds-spacing-05);
    border-block-end: 1px solid var(--cds-border-strong);
    background-color: var(--cds-field);
  }

  .color-field__input {
    inline-size: var(--cds-spacing-09);
    block-size: var(--cds-spacing-08);
    padding: var(--cds-spacing-02);
    border: 0;
    background: none;
    cursor: pointer;

    &:focus {
      outline: 2px solid var(--cds-focus);
      outline-offset: -2px;
    }
  }

  .color-field__value {
    @include type.type-style('code-02');
  }
</style>
