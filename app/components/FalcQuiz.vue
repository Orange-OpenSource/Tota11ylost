<!-- Tota11y Lost - FALC Quiz -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (c) Orange SA -->
<script setup lang="ts">
const emit = defineEmits<{ finished: [] }>()
const {
  steps,
  currentStep,
  stepIndex,
  stepNumber,
  progress,
  selectedChoice,
  answerState,
  isLocked,
  noSelectionError,
  selectedExplanation,
  validate,
  retry,
  nextStep } = useFalcQuiz(() => emit('finished'))

const stepTag = ref<HTMLElement | null>(null)

async function onNextStep() {
  await nextStep()
  await nextTick()
  stepTag.value?.focus()
}
</script>

<template>
  <form class="border border-default d-flex flex-column mx-large" @submit.prevent="validate">
    <div class="falc-progress" aria-hidden="true">
      <div class="falc-progress-bar" :style="{ width: `${progress}%` }" />
    </div>

    <div class="d-flex flex-column gap-large p-medium lg:p-2xlarge">
      <section class="d-flex flex-column align-items-start gap-small">
        <p ref="stepTag" class="tag m-none" tabindex="-1">
          <span aria-hidden="true">{{ $t('falc.quiz.tagTitle', { current: stepNumber, total: steps.length }) }}</span>
          <span class="visually-hidden">{{ $t('falc.quiz.tagTitleSr', { current: stepNumber, total: steps.length }) }}</span>
        </p>
        <p class="m-none fw-bold">
          {{ currentStep?.text }}
        </p>
      </section>

      <hr class="m-none">

      <section>
        <fieldset class="control-items-list" aria-describedby="falc-instruction">
          <legend class="mb-none">
            {{ $t('falc.quiz.question') }}
          </legend>
          <div id="falc-instruction" aria-live="polite">
            <div v-if="noSelectionError" class="alert alert-negative align-items-center falc-inline-alert">
              <span class="alert-icon" aria-hidden="true" />
              <div class="alert-container py-none">
                <p class="alert-label">
                  {{ $t('falc.quiz.noSelection') }}
                </p>
              </div>
            </div>
            <p v-else class="fs-bm text-muted mw-none mb-large">
              {{ $t('falc.quiz.instruction') }}
            </p>
          </div>
          <div
            v-if="isLocked"
            role="radiogroup"
            aria-readonly="true"
            class="d-flex flex-column gap-xsmall lg:px-large"
          >
            <div
              v-for="(choice, index) in currentStep?.choices"
              :key="`${stepIndex}-${index}`"
              class="radio-button-item align-items-center"
              :class="{ 'falc-choice-checked': selectedChoice === index }"
            >
              <div class="control-item-assets-container">
                <span
                  class="control-item-indicator"
                  role="radio"
                  aria-disabled="true"
                  tabindex="0"
                  :aria-checked="selectedChoice === index"
                  :aria-labelledby="`falc-choice-label-${stepIndex}-${index}`"
                />
              </div>
              <div class="control-item-text-container">
                <p :id="`falc-choice-label-${stepIndex}-${index}`" class="control-item-label falc-choice-label">
                  {{ choice.label }}
                </p>
              </div>
            </div>
          </div>

          <div v-else class="d-flex flex-column gap-xsmall lg:px-large">
            <div
              v-for="(choice, index) in currentStep?.choices"
              :key="`${stepIndex}-${index}`"
              class="radio-button-item align-items-center radio-button-item-outlined"
            >
              <div class="control-item-assets-container">
                <input
                  :id="`falc-choice-${stepIndex}-${index}`"
                  v-model="selectedChoice"
                  class="control-item-indicator"
                  type="radio"
                  :name="`falc-step-${stepIndex}`"
                  :value="index"
                >
              </div>
              <div class="control-item-text-container">
                <label
                  class="control-item-label falc-choice-label"
                  :for="`falc-choice-${stepIndex}-${index}`"
                >
                  {{ choice.label }}
                </label>
              </div>
            </div>
          </div>
        </fieldset>

        <div role="alert">
          <div v-if="answerState === 'wrong'" class="alert alert-message alert-negative mt-large">
            <span class="alert-icon" aria-hidden="true" />
            <div class="alert-container">
              <div class="alert-text-container">
                <p class="alert-label fw-bold">
                  {{ $t('falc.quiz.wrongAnswer') }}
                </p>
                <p>
                  {{ selectedExplanation }}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div role="status">
          <div v-if="answerState === 'correct'" class="alert alert-message alert-positive mt-large">
            <span class="alert-icon" aria-hidden="true" />
            <div class="alert-container">
              <div class="alert-text-container">
                <p class="alert-label fw-bold">
                  {{ $t('falc.quiz.correctAnswer') }}
                </p>
                <p>
                  {{ selectedExplanation }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="d-flex justify-content-center mt-large">
          <button
            v-if="answerState === 'correct'"
            type="button"
            class="btn btn-default"
            @click="onNextStep"
          >
            {{ $t('falc.quiz.nextQuizButton') }}
          </button>
          <button
            v-else-if="answerState === 'wrong'"
            type="button"
            class="btn btn-default"
            @click="retry"
          >
            {{ $t('falc.quiz.retryButton') }}
          </button>
          <button v-else type="submit" class="btn btn-default">
            {{ $t('falc.quiz.validateButton') }}
          </button>
        </div>
      </section>
    </div>
  </form>
</template>

<style scoped lang="scss">
.falc-choice-label {
  white-space: pre-line;
}

.falc-progress {
  height: 4px;
  background-color: var(--bs-color-border-default);
}

.falc-progress-bar {
  height: 100%;
  background-color: var(--bs-color-surface-brand-primary);
  transition: width 0.3s ease;
}

@media (prefers-reduced-motion: reduce) {
  .falc-progress-bar {
    transition: none;
  }
}
.falc-choice-checked {
  padding-block: 11px;
  padding-inline: 15px;
  border: 1px solid var(--bs-color-border-default);
}
.radio-button-item {
  margin-left: 0;
  padding-left: 16px;
}
.falc-inline-alert .alert-label {
  font-size: var(--bs-font-size-label-medium);
}

@media (min-width: 1024px) {
  .falc-inline-alert .alert-label {
    font-size: var(--bs-font-size-label-large);
  }
}
</style>
