<script setup lang="ts">
  import { computed, ref } from 'vue';

  import type { VrmExpressionNames } from '@/index';

  import { sliderValue, toggled } from '../../utils/carbonEvents';

  import Edit16 from '@carbon/icons/es/edit/16.js';
  import FaceSatisfied16 from '@carbon/icons/es/face--satisfied/16.js';
  import Microphone16 from '@carbon/icons/es/microphone/16.js';
  import Reset16 from '@carbon/icons/es/reset/16.js';
  import UserAvatar16 from '@carbon/icons/es/user--avatar/16.js';
  import View16 from '@carbon/icons/es/view/16.js';
  import ViewOff16 from '@carbon/icons/es/view--off/16.js';

  /**
   * Expression sliders for the loaded model, grouped by category in an accordion.
   *
   * The sliders are uncontrolled: while dragging, weights only flow upward through
   * the `change` event (the parent forwards them to `setExpression()`), so nothing
   * is written back to the slider being dragged and no reactive state is replaced
   * on every pointer move.
   */
  const props = defineProps<{ names: VrmExpressionNames }>();

  const emit = defineEmits<{ change: [name: string, weight: number]; reset: []; 'bust-up': [] }>();

  const autoBlink = defineModel<boolean>('autoBlink', { required: true });

  type CategoryId = 'emotion' | 'lipSync' | 'blink' | 'lookAt' | 'custom';

  /** Preset expressions per category (VRM 1.0 preset names). */
  const PRESET_CATEGORIES: { id: Exclude<CategoryId, 'custom'>; title: string; names: string[] }[] =
    [
      {
        id: 'emotion',
        title: 'Basic / Emotion',
        names: ['neutral', 'happy', 'angry', 'sad', 'relaxed', 'surprised']
      },
      { id: 'lipSync', title: 'Lip sync', names: ['aa', 'ih', 'ou', 'ee', 'oh'] },
      { id: 'blink', title: 'Blink', names: ['blink', 'blinkLeft', 'blinkRight'] },
      { id: 'lookAt', title: 'Look at', names: ['lookUp', 'lookDown', 'lookLeft', 'lookRight'] }
    ];

  const CATEGORY_ICONS = {
    emotion: FaceSatisfied16,
    lipSync: Microphone16,
    blink: ViewOff16,
    lookAt: View16,
    custom: Edit16
  } satisfies Record<CategoryId, unknown>;

  /** Categories with only the expressions the model actually defines. */
  const categories = computed(() => {
    const available = new Set<string>(props.names.preset);
    const known = new Set(PRESET_CATEGORIES.flatMap(category => category.names));
    const groups = PRESET_CATEGORIES.map(category => ({
      ...category,
      names: category.names.filter(name => available.has(name))
    }));
    // Presets not listed above (e.g. from a newer VRM spec) fall back to the first category.
    const others = props.names.preset.filter(name => !known.has(name));
    groups[0]?.names.push(...others);
    return [
      ...groups,
      { id: 'custom' as const, title: 'Custom', names: [...props.names.custom] }
    ].filter(group => group.names.length > 0 || group.id === 'blink');
  });

  const hasModel = computed(() => props.names.preset.length > 0 || props.names.custom.length > 0);

  /** Bumped on reset to remount the sliders back at 0. */
  const resetKey = ref(0);

  function reset(): void {
    resetKey.value++;
    emit('reset');
  }
</script>

<template>
  <cds-stack gap="5">
    <p v-if="!hasModel">Load a VRM model to control its expressions.</p>
    <template v-else>
      <cds-callout-notification
        title="How these sliders work"
        kind="info"
        status-icon-description="notification"
      >
        These sliders call <code>setExpression()</code> on the component instance. It bypasses Vue
        reactivity and applies the weight on the next frame, so it suits values that change
        frequently, such as sliders or lip sync. The <code>expressions</code> prop is intended for
        declarative use, such as occasionally switching facial expressions.
      </cds-callout-notification>
      <cds-button kind="tertiary" size="sm" @click="emit('bust-up')">
        Move camera to bust-up
        <cds-icon slot="icon" :icon="UserAvatar16" />
      </cds-button>
      <cds-accordion>
        <cds-accordion-item v-for="category in categories" :key="category.id">
          <span slot="title" class="expression-panel__category">
            <cds-icon :icon="CATEGORY_ICONS[category.id]" />
            {{ category.title }}
          </span>
          <cds-stack gap="3">
            <cds-toggle
              v-if="category.id === 'blink'"
              label-text="Auto blink (paused while the blink slider is set)"
              :toggled="autoBlink"
              @cds-toggle-changed="autoBlink = toggled($event)"
            />
            <cds-inline-notification
              v-if="category.id === 'lookAt'"
              title="Note"
              kind="info"
              subtitle="On models whose look-at uses expressions, the eyes are driven by look-at every frame, so these sliders may have no visible effect."
              low-contrast
              hide-close-button
            />
            <cds-slider
              v-for="name in category.names"
              :key="`${name}-${resetKey}`"
              value="0"
              :label-text="name"
              min="0"
              max="1"
              step="0.01"
              @cds-slider-changed="emit('change', name, sliderValue($event))"
            >
              <cds-slider-input type="number" :name="name" aria-label="Slider value" />
            </cds-slider>
          </cds-stack>
        </cds-accordion-item>
      </cds-accordion>
      <cds-button kind="tertiary" size="sm" @click="reset">
        Reset expressions
        <cds-icon slot="icon" :icon="Reset16" />
      </cds-button>
    </template>
  </cds-stack>
</template>

<style scoped>
  .expression-panel__category {
    display: inline-flex;
    align-items: center;
    gap: var(--cds-spacing-03);
  }
</style>
