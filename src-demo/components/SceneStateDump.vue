<script setup lang="ts">
  import { computed } from 'vue';

  import type { VrmCameraState, VrmSceneState } from '@/index';

  const props = defineProps<{ camera?: VrmCameraState; scene?: VrmSceneState }>();

  type Row = { key: string; value: string; color?: string };

  /** Fixed 3-decimal formatting; arrays are shown as `[x, y, z]`. */
  function format(value: unknown): string {
    if (typeof value === 'number') return value.toFixed(3);
    if (Array.isArray(value)) return `[${value.map(format).join(', ')}]`;
    return String(value);
  }

  function rows(record: Record<string, unknown>): Row[] {
    return Object.entries(record).map(([key, value]) => ({
      key,
      value: format(value),
      color: key === 'color' ? String(value) : undefined
    }));
  }

  const categories = computed(() => {
    const { camera, scene } = props;
    if (!(camera && scene)) return [];
    return [
      { title: 'Camera', rows: rows(camera) },
      { title: 'Ambient light', rows: rows(scene.ambientLight) },
      { title: 'Directional light', rows: rows(scene.directionalLight) }
    ];
  });
</script>

<template>
  <section class="scene-state" aria-label="Scene state">
    <p v-if="categories.length === 0" class="scene-state__empty">Renderer is not ready.</p>
    <div v-for="category in categories" :key="category.title" class="scene-state__category">
      <h3 class="scene-state__title">{{ category.title }}</h3>
      <dl class="scene-state__list">
        <template v-for="row in category.rows" :key="row.key">
          <dt>{{ row.key }}</dt>
          <dd>
            <span v-if="row.color" class="scene-state__swatch" :style="{ background: row.color }" />
            {{ row.value }}
          </dd>
        </template>
      </dl>
    </div>
  </section>
</template>

<style scoped>
  .scene-state {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--cds-spacing-05, 1rem);
    margin-top: var(--cds-spacing-05, 1rem);
  }

  .scene-state__title {
    margin: 0 0 var(--cds-spacing-03, 0.5rem);
    font-size: 0.875rem;
    font-weight: 600;
  }

  .scene-state__list {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 0.125rem var(--cds-spacing-04, 0.75rem);
    margin: 0;
    font-family: var(--cds-code-01-font-family, monospace);
    font-size: 0.75rem;
  }

  .scene-state__list dt {
    color: var(--cds-text-secondary, #525252);
  }

  .scene-state__list dd {
    margin: 0;
    word-break: break-all;
  }

  .scene-state__swatch {
    display: inline-block;
    width: 0.75em;
    height: 0.75em;
    margin-right: 0.25em;
    vertical-align: middle;
    border: 1px solid var(--cds-border-subtle, #c6c6c6);
  }

  .scene-state__empty {
    margin: 0;
    color: var(--cds-text-secondary, #525252);
  }
</style>
