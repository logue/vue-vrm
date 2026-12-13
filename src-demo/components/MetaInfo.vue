<script setup lang="ts">
  import { computed } from 'vue';

  import type { VrmMeta } from '@/index';

  import KeyValueList, { type KeyValueRow } from './KeyValueList.vue';
  import PanelSection from './PanelSection.vue';

  import Tag16 from '@carbon/icons/es/tag/16.js';

  const props = defineProps<{ meta?: VrmMeta }>();

  function format(value: unknown): string {
    if (Array.isArray(value)) return value.join(', ');
    return String(value);
  }

  /** Every field except the thumbnail, in the order the model defines them. Empty values are skipped. */
  const rows = computed<KeyValueRow[]>(() => {
    if (!props.meta) return [];
    return Object.entries(props.meta)
      .filter(([key, value]) => key !== 'thumbnail' && value !== undefined && value !== '')
      .filter(([, value]) => !(Array.isArray(value) && value.length === 0))
      .map(([key, value]) => {
        const text = format(value);
        return { key, value: text, href: /^https?:\/\//.test(text) ? text : undefined };
      });
  });
</script>

<template>
  <PanelSection title="Model metadata" :icon="Tag16">
    <p v-if="!meta" class="meta-info__empty">No model is loaded.</p>
    <template v-else>
      <img
        v-if="meta.thumbnail"
        class="meta-info__thumbnail"
        :src="meta.thumbnail"
        alt="Model thumbnail"
      />
      <KeyValueList title="Model metadata" :rows="rows" />
    </template>
  </PanelSection>
</template>

<style lang="scss" scoped>
  @use '@carbon/styles/scss/type';

  .meta-info__thumbnail {
    display: block;
    inline-size: 8rem;
    block-size: auto;
    border: 1px solid var(--cds-border-subtle-01);
  }

  .meta-info__empty {
    @include type.type-style('body-compact-01');

    color: var(--cds-text-secondary);
  }
</style>
