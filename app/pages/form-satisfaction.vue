<!-- Tota11y Lost - Form Satisfaction (Zoomed-at-500% + tooltips) -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later / Copyright (c) Orange SA -->
<script setup lang="ts">
import Tooltip from '~/components/ui/Tooltip.vue'

definePageMeta({ layout: 'without-footer', title: 'formSimu.tabTitle' })

const { t } = useI18n()
const gameStore = useGameStore()
const { goToNextPage } = useNextPage()

const answer1 = ref('')
const answer2 = ref('')
const error1 = ref('')
const error2 = ref('')

const showSubmitHint = ref(false)
const submitted = ref(false)

function checkAnswer1() {
  const answer = answer1.value.trim().toLowerCase()
  if (!answer) return t('formSimu.errorRequired')

  if (answer !== 'harriet tubman' && answer !== 'tubman') return t('formSimu.errorWrongAnswer')
  return ''
}

function checkAnswer2() {
  if (!answer2.value) return t('formSimu.errorRequiredChoice')
  if (answer2.value !== '20') return t('formSimu.errorWrongAnswer')
  return ''
}

function onValidate() {
  submitted.value = true

  error1.value = checkAnswer1()
  error2.value = checkAnswer2()

  if (error1.value || error2.value) return
  gameStore.finishTimer()
  goToNextPage()
}
watch(answer1, () => {
  error1.value = ''
})
watch(answer2, () => {
  error2.value = ''
})

// Prevents zooming with Ctrl + mouse wheel
function blockWheelZoom(e: WheelEvent) {
  if (e.ctrlKey) e.preventDefault()
}

// Prevents zooming with Ctrl + "+", Ctrl + "-", Ctrl + "0"
function blockKeyZoom(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) {
    e.preventDefault()
  }
}

onMounted(() => {
  window.addEventListener('wheel', blockWheelZoom, { passive: false })
  window.addEventListener('keydown', blockKeyZoom)
})

onBeforeUnmount(() => {
  window.removeEventListener('wheel', blockWheelZoom)
  window.removeEventListener('keydown', blockKeyZoom)
})
</script>

<template>
  <ClientOnly>
    <main class="satisfaction-page" data-tooltip-container>
      <div class="position-absolute top-0 start-0 mt-small ms-small">
        <Tooltip
          :text="$t('formSimu.information1')"
          label="Indice de navigation 1"
          placement="right-start"
          direction-navigation="right"
          icon-color="black"
        />
      </div>
      <div class="content-width position-relative">
        <video
          class="video-banner object-fit-cover pe-none w-100"
          autoplay
          muted
          loop
          playsinline
          aria-hidden="true"
          tabindex="-1"
        >
          <source src="/game-assets/mp3/game-satisfaction-banner.mp4" type="video/mp4">
        </video>
        <div class="position-absolute top-50 end-50">
          <Tooltip
            :text="$t('formSimu.information2')"
            label="Indice de navigation 2"
            placement="right-start"
            direction-navigation="down"
            icon-color="white"
          />
        </div>
      </div>
      <article class="content-width">
        <h1 class="border-bottom border-default">
          Harriet Tubman
        </h1>
        <div class="float-start me-large">
          <figure class="figure">
            <img
              class="figure-img img-fluid article-img"
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Harriet_Tubman_%28circa_1885%29.jpg/500px-Harriet_Tubman_%28circa_1885%29.jpg"
              alt="Portrait de Harriet Tubman vers 1885"
            >
            <figcaption class="figure-caption">
              Portrait de Harriet Tubman vers 1885
            </figcaption>
          </figure>
        </div>

        <p class="mw-none">
          {{ $t('formSimu.summary1') }}
        </p>
        <p class="mw-none">
          {{ $t('formSimu.summary2') }}
        </p>
        <p class="mw-none">
          {{ $t('formSimu.summary3') }}
        </p>
        <p class="mw-none">
          {{ $t('formSimu.summary4') }}
          <Tooltip
            :text="$t('formSimu.information3')"
            label="Indice de navigation 3"
            placement="left-start"
            direction-navigation="left"
            icon-color="black"
          />
        </p>

        <p class="mw-none">
          {{ $t('formSimu.summary5') }}
        </p>

        <h2>
          Biographie
        </h2>
        <p class="mw-none position-relative">
          <span class="position-absolute top-0 start-0 ms-small mt-small">
            <Tooltip
              :text="$t('formSimu.information4')"
              label="Indice de navigation 4"
              direction-navigation="down"
            />
          </span>
          {{ $t('formSimu.biography1') }}
        </p>
        <p class="mw-none">
          {{ $t('formSimu.biography2') }}
        </p>
        <p class="mw-none">
          {{ $t('formSimu.biography3') }}
        </p>
        <p class="mw-none">
          <Tooltip
            :text="$t('formSimu.information5')"
            label="Indice de navigation 5"
            placement="right-start"
            direction-navigation="right"
            icon-color="black"
          /> {{ $t('formSimu.biography4') }}
        </p>
        <p class="mw-none clearfix">
          {{ $t('formSimu.biography5') }}
          <span class="float-end">
            <Tooltip
              :text="$t('formSimu.information6')"
              label="Indice de navigation 6"
              placement="bottom"
              direction-navigation="down"
              icon-color="black"
            />
          </span>
        </p>

        <p class="mw-none">
          Source : <a class="link link-chevron" href="https://fr.wikipedia.org/wiki/Harriet_Tubman">Wikipédia</a>
        </p>
      </article>
      <form
        class="content-width d-flex flex-column gap-xlarge p-xlarge bg-surface-secondary border-start border-brand-primary border-thick"
        novalidate
        @submit.prevent="onValidate"
      >
        <div class="d-flex flex-column gap-medium">
          <div>
            <Tooltip
              :text="$t('formSimu.information9')"
              label="Indice de navigation 9"
              placement="right-start"
              icon-color="black"
              :interactive="false"
              direction-navigation="up"
              :offset="[0, 20]"
            />
          </div>
          <h2 class="mb-none">
            {{ $t('formSimu.simpleField') }}
          </h2>
          <p class="mw-none mb-none fst-italic">
            {{ $t('formSimu.requiredInfo') }}<span class="text-status-negative" aria-hidden="true">*</span>
          </p>
        </div>
        <div class="d-flex flex-column gap-medium">
          <div class="d-flex justify-content-between align-items-center">
            <p id="question-1" class="mw-none mb-none fw-bold fs-bl">
              {{ $t('formSimu.question1') }}<span class="text-status-negative" aria-hidden="true">*</span>
            </p>
            <Tooltip
              :text="$t('formSimu.information7')"
              label="Indice de navigation 7"
              placement="left-start"
              direction-navigation="left"
              icon-color="black"
            />
          </div>
          <div class="text-input quiz-input">
            <div class="text-input-container text-input-container-outlined">
              <label for="answer_1">{{ $t('formSimu.question1') }}</label>
              <input
                id="answer_1"
                v-model="answer1"
                type="text"
                class="text-input-field"
                :aria-invalid="!!error1"
                :aria-describedby="error1"
                required
              >
            </div>
            <p id="error-1" class="error-text">
              {{ error1 }}
            </p>
          </div>
        </div>
        <div>
          <Tooltip
            :text="$t('formSimu.information8')"
            label="Indice de navigation 8"
            placement="right-start"
            icon-color="black"
            direction-navigation="up"
          />
          <fieldset class="control-items-list">
            <legend class="mw-none mb-medium">
              {{ $t('formSimu.question2') }}<span class="text-status-negative" aria-hidden="true">*</span>
            </legend>
            <div class="d-flex justify-content-between gap-medium">
              <div v-for="amount in ['5', '50', '10', '20']" :key="amount" class="radio-button-item flex-fill">
                <div class="control-item-assets-container">
                  <input
                    :id="`amount-${amount}`"
                    v-model="answer2"
                    class="control-item-indicator"
                    type="radio"
                    name="amount"
                    :value="amount"
                    :aria-invalid="!!error2"
                    aria-describedby="error-2"
                    required
                  >
                </div>
                <div class="control-item-text-container">
                  <label class="control-item-label" :for="`amount-${amount}`">{{ amount }} $</label>
                </div>
              </div>
            </div>
            <p id="error-2" class="control-item-error-message">
              {{ error2 }}
            </p>
          </fieldset>
        </div>
        <div class="d-flex align-items-center gap-small align-self-start">
          <button type="submit" class="btn btn-brand">
            {{ $t('formSimu.validateButton') }}
          </button>
          <Tooltip
            v-if="showSubmitHint"
            :text="$t('formSimu.information10')"
            label="Indice de navigation 10"
            placement="right-start"
            icon-color="black"
          />
        </div>
      </form>
      <div class="w-100 d-flex justify-start">
        <GameHints
          page-id="formSatisfaction"
          large-text
          @available="showSubmitHint = true"
        />
      </div>
      <p class="visually-hidden" role="status">
        {{ showSubmitHint ? $t('formSimu.submitHintAnnounce') : '' }}
      </p>
    </main>
  </ClientOnly>
</template>

<style scoped lang="scss" src="~/assets/styles/game-form-satisfaction.scss"></style>

<style>
/* Prolonge le fond du header du site vers la droite, uniquement sur cette page */
body:has(.satisfaction-page) header {
  box-shadow: 0 0 0 50000px #000;
  clip-path: inset(0 -50000px 0 0);
}
</style>
