<!-- Tota11y Lost - Contrast Simulation Composable -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (c) Orange SA -->
<script setup lang="ts">
import ModalPopup from '~/components/ui/ModalPopup.vue'

const { t } = useI18n()
const { goToNextPage } = useNextPage()

const { buttonStyle, start, reset } = useContrast()

type ButtonDef = { label: string, id: string }

const modalVisible = ref(false)
const explanationModalWrapper = ref<HTMLElement | null>(null)

const showError = ref(false)
const isStarted = ref(false)
const currentQuestionIndex = ref(0)
const shuffleVersion = ref(0)
const answersGrid = ref<HTMLElement | null>(null)
const questionTitle = ref<HTMLElement | null>(null)

const questions = computed(() => [
  { text: t('contrast.question1'), choices: [t('contrast.choice1'), t('contrast.choice2'), t('contrast.choice3')], answer: t('contrast.choice2'), explanation: t('contrast.explanations.0'), explanationTitle: t('contrast.explanationTitles.0'), wrongExplanation: t('contrast.wrongExplanations.0') },
  { text: t('contrast.question2'), choices: [t('contrast.choice4'), t('contrast.choice5'), t('contrast.choice6')], answer: t('contrast.choice4'), explanation: t('contrast.explanations.1'), explanationTitle: t('contrast.explanationTitles.1'), wrongExplanation: t('contrast.wrongExplanations.1') },
  { text: t('contrast.question3'), choices: [t('contrast.choice7'), t('contrast.choice8'), t('contrast.choice9')], answer: t('contrast.choice9'), explanation: t('contrast.explanations.2'), explanationTitle: t('contrast.explanationTitles.2'), wrongExplanation: t('contrast.wrongExplanations.2') },
])
const currentQuestion = computed(() => questions.value[currentQuestionIndex.value])
const isLastQuestion = computed(() => currentQuestionIndex.value >= questions.value.length - 1)
const buttonDefs = computed<ButtonDef[]>(() => {
  const choices = currentQuestion.value?.choices ?? []
  const shuffledChoices = [...choices].sort(() => Math.random() - 0.5)

  return shuffledChoices.map((choice, index) => ({
    label: choice,
    id: `choice-${currentQuestionIndex.value}-${shuffleVersion.value}-${index}`,
  }))
})

async function startGame() {
  isStarted.value = true
  start()
  await nextTick()
  questionTitle.value?.focus()
}

async function handleButtonClick(selectedLabel: string) {
  if (selectedLabel === currentQuestion.value?.answer) {
    showError.value = false
    modalVisible.value = true
    return
  }

  showError.value = false
  await nextTick()
  showError.value = true
  shuffleVersion.value += 1
  await nextTick()
  answersGrid.value?.querySelector('button')?.focus()
}

async function onExplanationModalHidden() {
  modalVisible.value = false
  if (isLastQuestion.value) {
    goToNextPage()
    return
  }

  currentQuestionIndex.value += 1
  reset()
  await nextTick()
  questionTitle.value?.focus()
}

onMounted(() => {
  explanationModalWrapper.value?.addEventListener('hidden.bs.modal', onExplanationModalHidden)
})

onUnmounted(() => {
  explanationModalWrapper.value?.removeEventListener('hidden.bs.modal', onExplanationModalHidden)
})
</script>

<template>
  <main class="fs-hm mw-none px-large">
    <GameHeader :page-title="$t('contrast.pageTitle')" />
    <div class="mx-large">
      <h2>{{ $t('contrast.descriptionHeading') }}</h2>
      <p class="fs-hm">
        {{ $t('contrast.descriptionText1') }}
      </p>
      <p class="fs-hm">
        {{ $t('contrast.descriptionText2') }}
      </p>
      <h2>{{ $t('contrast.userTypeHeading') }}</h2>
      <p class="fs-hm">
        {{ $t('contrast.userTypeText') }}
      </p>

      <h2>{{ $t('contrast.rulesHeading') }}</h2>
      <ul>
        <li>{{ $t('contrast.rule1') }}</li>
        <li>{{ $t('contrast.rule2') }}</li>
      </ul>
    </div>
    <div v-if="!isStarted" class="mx-large my-4xlarge">
      <h3>{{ $t('contrast.readyTitle') }}</h3>
      <button type="button" class="btn btn-brand fs-hs" @click="startGame">
        {{ $t('contrast.readyButton') }}
      </button>
    </div>
    <div v-else class="mx-large mt-4xlarge d-flex flex-column">
      <h3
        ref="questionTitle"
        tabindex="-1"
        class="questions"
      >
        {{ currentQuestion?.text }}
      </h3>
      <div ref="answersGrid" class="w-100 row row-cols-1 md:row-cols-3 gx-medium gy-medium ">
        <div v-for="btn in buttonDefs" :key="btn.id" class="col">
          <button
            type="button"
            class="btn btn-strong fs-hs w-100 h-100 answer-buttons"
            :style="buttonStyle"
            @click="handleButtonClick(btn.label)"
          >
            {{ btn.label }}
          </button>
        </div>
      </div>
      <div role="alert" class="w-100 my-large">
        <div v-if="showError" class="wrong-answer d-flex align-items-center gap-small py-medium px-large bg-surface-status-negative-muted text-start">
          <svg
            class="wrong-answer-icon text-status-negative"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="currentColor"
              d="M12 2.4A9.6 9.6 0 0 0 2.4 12a9.6 9.6 0 0 0 9.6 9.6 9.6 9.6 0 0 0 9.6-9.6A9.6 9.6 0 0 0 12 2.4Zm-1.2 5.631c0-1.187.4-1.758 1.2-1.758.8 0 1.2.57 1.2 1.758v4.535c0 1.188-.385 1.774-1.2 1.774-.8 0-1.2-.585-1.2-1.774V8.031Zm1.187 10.119a1.394 1.394 0 0 1-1.387-1.407 1.38 1.38 0 0 1 1.387-1.391 1.39 1.39 0 0 1 1.388 1.39c0 .768-.622 1.408-1.388 1.408Z"
            />
          </svg>
          <p class="fw-bold m-none">
            {{ currentQuestion?.wrongExplanation }}
          </p>
        </div>
      </div>
    </div>
    <div ref="explanationModalWrapper">
      <ModalPopup v-model="modalVisible" :title="$t('contrast.goodAnswer')">
        <template #body>
          <h2 class="fs-hm">
            {{ currentQuestion?.explanationTitle }}
          </h2>
          <p class="fs-hm">
            {{ currentQuestion?.explanation }}
          </p>
        </template>
      </ModalPopup>
    </div>
  </main>
</template>

<style scoped src="~/assets/styles/game-contrast.scss"></style>
