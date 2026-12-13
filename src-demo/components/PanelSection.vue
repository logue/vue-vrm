<script setup lang="ts">
  import type CDSIcon from '@carbon/web-components/es/components/icon/icon.js';

  /** A titled group of form controls inside a tab panel; the icon identifies the group. */
  defineProps<{ title: string; icon: CDSIcon['icon'] }>();
</script>

<template>
  <section class="panel-section">
    <h3 class="panel-section__title">
      <cds-icon :icon="icon" class="panel-section__icon" />
      {{ title }}
    </h3>
    <cds-stack gap="5">
      <slot />
    </cds-stack>
  </section>
</template>

<style lang="scss" scoped>
  @use '@carbon/styles/scss/type';

  .panel-section__title {
    @include type.type-style('heading-compact-02');

    display: flex;
    align-items: center;
    gap: var(--cds-spacing-03);
    margin-block-end: var(--cds-spacing-05);
  }

  .panel-section__icon {
    color: var(--cds-icon-primary);
  }
</style>
