<!-- Tota11y Lost - Game Hints Panel -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later / Copyright (c) Orange SA -->
<script setup lang="ts">
const props = defineProps<{
  pageId: string
  isFormRegistration?: boolean
  delayMs?: number
  debug?: boolean
  customClass?: string
  largeText?: boolean
}>()

const emit = defineEmits<{
  hint: [index: number]
  available: []
}>()

const hints = useHints({
  pageId: props.pageId,
  isFormRegistration: props.isFormRegistration || (props.delayMs !== undefined && props.delayMs < 10000),
  delayMs: props.delayMs,
  debug: props.debug,
  onHint: (index: number) => emit('hint', index),
})

watch(hints.hintsAvailable, (isAvailable) => {
  if (isAvailable) emit('available')
}, { immediate: true })
</script>

<template>
  <div v-show="hints.hintsAvailable.value" :class="customClass">
    <h2>{{ $t('form.hintsHeading') }}</h2>
    <p :class="{ 'fs-hm': largeText }" role="alert">
      {{ isFormRegistration ? $t('hints.hintsAvailableNow') : $t('hints.hintsAvailable') }}
    </p>
    <div class="indicesDiv">
      <div v-for="(text, i) in hints.hintTexts.value" :key="i" role="alert">
        <h3>{{ $t(`form.hint${(i as number) + 1}Heading`) }}</h3>
        <p :class="{ 'fs-hm': largeText }" style="white-space: pre-line;">
          {{ text }}
        </p>
      </div>
      <div class="my-medium">
        <button
          type="button"
          class="btn fs-hs p-small btn-brand"
          :disabled="hints.noMoreHints.value"
          :aria-label="hints.noMoreHints.value ? $t('hints.noMoreHints') : hints.hintButtonA11yLabel.value"
          @click="hints.takeHint()"
        >
          {{ hints.noMoreHints.value ? $t('hints.noMoreHints') : hints.hintButtonLabel.value }}
        </button>
      </div>
    </div>
  </div>
</template>
