<script setup lang="ts">
  /** One property row. `href` renders the value as a link; `color` adds a swatch before it. */
  export type KeyValueRow = { key: string; value: string; href?: string; color?: string };

  /** Key-value dump rendered as a condensed, flush Carbon structured list. */
  defineProps<{ title: string; rows: KeyValueRow[] }>();
</script>

<template>
  <cds-structured-list class="key-value-list" condensed flush :aria-label="title">
    <cds-structured-list-head>
      <cds-structured-list-header-row>
        <cds-structured-list-header-cell>Property</cds-structured-list-header-cell>
        <cds-structured-list-header-cell>Value</cds-structured-list-header-cell>
      </cds-structured-list-header-row>
    </cds-structured-list-head>
    <cds-structured-list-body>
      <cds-structured-list-row v-for="row in rows" :key="row.key">
        <cds-structured-list-cell>{{ row.key }}</cds-structured-list-cell>
        <cds-structured-list-cell class="key-value-list__value">
          <span
            v-if="row.color"
            class="key-value-list__swatch"
            :style="{ background: row.color }"
          />
          <a v-if="row.href" :href="row.href" target="_blank" rel="noopener noreferrer">{{
            row.value
          }}</a>
          <template v-else>{{ row.value }}</template>
        </cds-structured-list-cell>
      </cds-structured-list-row>
    </cds-structured-list-body>
  </cds-structured-list>
</template>

<style lang="scss" scoped>
  @use '@carbon/styles/scss/type';

  .key-value-list__value {
    @include type.type-style('code-01');

    overflow-wrap: anywhere;
    white-space: pre-wrap;

    a {
      color: var(--cds-link-primary);
    }
  }

  .key-value-list__swatch {
    display: inline-block;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    margin-inline-end: var(--cds-spacing-02);
    border: 1px solid var(--cds-border-strong-01);
    vertical-align: middle;
  }
</style>
