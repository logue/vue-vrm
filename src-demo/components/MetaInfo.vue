<script setup lang="ts">
  import { computed } from 'vue';

  import type { VrmMeta } from '@/index';

  const props = defineProps<{ meta?: VrmMeta }>();

  type Row = { key: string; value: string; href?: string };

  function format(value: unknown): string {
    if (Array.isArray(value)) return value.join(', ');
    return String(value);
  }

  /** Every field except the thumbnail, in the order the model defines them. Empty values are skipped. */
  const rows = computed<Row[]>(() => {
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
  <section class="meta-info" aria-labelledby="meta-info-title">
    <h3 id="meta-info-title" class="meta-info__title">Model meta</h3>
    <p v-if="!meta" class="meta-info__empty">No model is loaded.</p>
    <div v-else class="meta-info__body">
      <img
        v-if="meta.thumbnail"
        class="meta-info__thumbnail"
        :src="meta.thumbnail"
        alt="Model thumbnail"
      />
      <dl class="meta-info__list">
        <template v-for="row in rows" :key="row.key">
          <dt>{{ row.key }}</dt>
          <dd>
            <a v-if="row.href" :href="row.href" target="_blank" rel="noopener noreferrer">{{
              row.value
            }}</a>
            <template v-else>{{ row.value }}</template>
          </dd>
        </template>
      </dl>
    </div>
  </section>
</template>

<style scoped>
  .meta-info__title {
    margin: 0 0 var(--cds-spacing-03, 0.5rem);
    font-size: 0.875rem;
    font-weight: 600;
  }

  .meta-info__body {
    display: flex;
    flex-wrap: wrap;
    gap: var(--cds-spacing-05, 1rem);
    align-items: flex-start;
  }

  .meta-info__thumbnail {
    width: 128px;
    height: auto;
    border: 1px solid var(--cds-border-subtle, #c6c6c6);
  }

  .meta-info__list {
    display: grid;
    flex: 1 1 220px;
    grid-template-columns: max-content 1fr;
    gap: 0.125rem var(--cds-spacing-04, 0.75rem);
    margin: 0;
    font-family: var(--cds-code-01-font-family, monospace);
    font-size: 0.75rem;
  }

  .meta-info__list dt {
    color: var(--cds-text-secondary, #525252);
  }

  .meta-info__list dd {
    margin: 0;
    word-break: break-all;
    white-space: pre-wrap;
  }

  .meta-info__empty {
    margin: 0;
    color: var(--cds-text-secondary, #525252);
  }
</style>
