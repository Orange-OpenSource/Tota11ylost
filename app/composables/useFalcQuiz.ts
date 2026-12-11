// Tota11y Lost - FALC Quiz Composable
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) Orange SA
    type I18nMessage = Parameters<ReturnType<typeof useI18n>['rt']>[0]

    interface RawChoice {
    label: I18nMessage
    explanation: I18nMessage
    }

    interface RawStep {
    text: I18nMessage
    choices: RawChoice[]
    }
    const answerState = ref<'pending' | 'correct' | 'wrong'>('pending')
    const CORRECT_ANSWERS = [2, 1, 0]

export function useFalcQuiz(onFinished: () => void) {
    const { tm, rt } = useI18n()

    const steps = computed(() =>
    (tm('falc.quiz.steps') as RawStep[]).map(step => ({
        text: rt(step.text),
        choices: step.choices.map(choice => ({
                    label: rt(choice.label),
                    explanation: rt(choice.explanation),
                })),
    })),
    )
    const stepIndex = ref(0)
    const selectedChoice = ref<number | null>(null)
    const noSelectionError = ref(false)

    const isLocked = computed(() => answerState.value !== 'pending')
    const currentStep = computed(() => steps.value[stepIndex.value])
    const stepNumber = computed(() => stepIndex.value + 1)
    const progress = computed(() => (stepNumber.value / steps.value.length) * 100)
    const isLastStep = computed(() => stepIndex.value >= steps.value.length - 1)
    const selectedExplanation = computed(() =>
        selectedChoice.value === null
            ? ''
            : currentStep.value?.choices[selectedChoice.value]?.explanation ?? '',
    )
    watch(selectedChoice, (value) => {
        if (value !== null) {
            noSelectionError.value = false
        }
    })

    async function showNoSelectionError() {
        noSelectionError.value = false
        await nextTick()
        noSelectionError.value = true
    }

    async function validate() {
        if (selectedChoice.value === null) {
            await showNoSelectionError()
            return
        }

        answerState.value = selectedChoice.value === CORRECT_ANSWERS[stepIndex.value]
            ? 'correct'
            : 'wrong'
    }
    function retry() {
        answerState.value = 'pending'
        noSelectionError.value = false
        selectedChoice.value = null
    }

    async function nextStep() {
        noSelectionError.value = false
        answerState.value = 'pending'
        if (isLastStep.value) {
            onFinished()
            return
        }

        stepIndex.value += 1
        selectedChoice.value = null
    }
    return {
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
        nextStep,
    }
}
