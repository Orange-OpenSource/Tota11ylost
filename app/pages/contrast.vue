<!-- Tota11y Lost - Contrast Simulation Composable -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (c) Orange SA -->
<script setup lang="ts">
definePageMeta({ title: 'contrast.tabTitle' })

const { t } = useI18n()
const { goToNextPage } = useNextPage()

const { buttonStyle, start, reset, reveal } = useContrast()

type ButtonDef = { label: string, id: string }

const isCorrect = ref<boolean | null>(null)
const isDisabled = ref(false)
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
    isCorrect.value = true
    isDisabled.value = true
    reveal()
    return
  }

  isCorrect.value = null
  await nextTick()
  isCorrect.value = false
  shuffleVersion.value += 1
  await nextTick()
  answersGrid.value?.querySelector('button')?.focus()
}

async function nextQuestion() {
  if (isLastQuestion.value) {
    goToNextPage()
    return
  }

  isCorrect.value = null
  isDisabled.value = false

  currentQuestionIndex.value += 1
  reset()
  await nextTick()
  questionTitle.value?.focus()
}
</script>

<template>
  <main class="fs-hm mw-none px-large">
    <GameHeader :page-title="$t('contrast.pageTitle')" />
    <div class="mx-large">
      <h3>{{ $t('contrast.descriptionHeading') }}</h3>
      <p class="fs-hm">
        {{ $t('contrast.descriptionText1') }}
      </p>
      <p class="fs-hm">
        {{ $t('contrast.descriptionText2') }}
      </p>
      <h3>{{ $t('contrast.userTypeHeading') }}</h3>
      <p class="fs-hm">
        {{ $t('contrast.userTypeText') }}
      </p>
      <h3>{{ $t('contrast.rulesHeading') }}</h3>
      <ul>
        <li>{{ $t('contrast.rule1') }}</li>
        <li>{{ $t('contrast.rule2') }}</li>
      </ul>
    </div>
    <div v-if="!isStarted" class="mx-large my-4xlarge">
      <h3>{{ $t('contrast.readyTitle') }}</h3>
      <button type="button" class="btn btn-strong fs-hs" @click="startGame">
        {{ $t('contrast.readyButton') }}
      </button>
    </div>
    <div v-else class="mx-large mt-4xlarge d-flex flex-column gap-large">
      <h3
        ref="questionTitle"
        tabindex="-1"
        class="questions"
      >
        {{ currentQuestion?.text }}
      </h3>
      <div ref="answersGrid" class="w-100 row row-cols-1 md:row-cols-3 gy-medium">
        <div v-for="btn in buttonDefs" :key="btn.id" class="col">
          <button
            type="button"
            class="btn btn-strong fs-hs w-100 h-100 answer-buttons"
            :style="buttonStyle"
            :disabled="isDisabled"
            @click="handleButtonClick(btn.label)"
          >
            {{ btn.label }}
          </button>
        </div>
      </div>
      <div role="alert">
        <div v-if="isCorrect === false" class="alert alert-message alert-negative">
          <span class="alert-icon">
            <span class="visually-hidden">{{ t('contrast.alertError') }}</span>
          </span>
          <div class="alert-container">
            <div class="alert-text-container">
              <p class="alert-label fw-bold">
                {{ t('contrast.incorrectAnswer') }}
              </p>
              <p>
                {{ currentQuestion?.wrongExplanation }}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div role="status">
        <div v-if="isCorrect === true" class="alert alert-message alert-positive">
          <span class="alert-icon">
            <span class="visually-hidden">{{ t('contrast.alertSuccess') }}</span>
          </span>
          <div class="alert-container">
            <div class="alert-text-container">
              <p class="alert-label fw-bold">
                {{ currentQuestion?.explanationTitle }}
              </p>
              <p>
                {{ currentQuestion?.explanation }}
              </p>
            </div>
          </div>
        </div>
      </div>
      <button
        v-if="isCorrect === true"
        type="button"
        class="btn btn-strong align-self-start mb-large"
        @click="nextQuestion"
      >
        {{ isLastQuestion ? $t('contrast.nextStep') : $t('contrast.nextQuestion') }}
      </button>
    </div>
  </main>
</template>

<style scoped src="~/assets/styles/game-contrast.scss"></style>
