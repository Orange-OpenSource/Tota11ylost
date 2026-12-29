<!-- Tota11y Lost - Scores (Final scoreboard with Firebase) -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later / Copyright (c) Orange SA -->
<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'scores.tabTitle' })

const gameStore = useGameStore()
const { t } = useI18n()
const { storeScore, getGeneralScores, getTodayScores } = useFirebaseScores()

interface ScoreEntry {
  pseudo: string
  timer: number
}

const todayScores = ref<ScoreEntry[]>([])
const generalScores = ref<ScoreEntry[]>([])
const currentTodayRow = ref<HTMLElement | null>(null)
const currentGeneralRow = ref<HTMLElement | null>(null)
const pseudo = computed(() => gameStore.pseudo)
const version = computed(() => gameStore.version)
const categoriesRestantes = computed(() => gameStore.categoriesRestantes)

// Catégories sélectionnées (inverse des restantes)
const selectedCategories = computed(() => {
  const allCategories = ['visual', 'physical', 'hearing', 'cognitive']
  return allCategories.filter(cat => !categoriesRestantes.value.includes(cat))
})

// Visual format: "05min 30s" — aria-hidden, abbreviations from i18n (with EN plurals)
function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60

  const parts: string[] = []
  if (h > 0) parts.push(`${h}${t('common.time.hour.abbr', h)}`)
  parts.push(`${String(m).padStart(2, '0')}${t('common.time.minute.abbr', m)}`)
  parts.push(`${String(s).padStart(2, '0')}${t('common.time.second.abbr', s)}`)
  return parts.join(' ')
}

function formatTime2(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60

  const hh = String(h).padStart(2, '0')
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')

  if (h > 0) {
    return `${hh}:${mm}:${ss}`
  }

  return `${mm}:${ss}`
}

// Accessible format: "5 minutes 30 secondes" — visually hidden, for screen readers
function formatTimeA11y(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  const parts: string[] = []
  if (h > 0) parts.push(`${h} ${t('common.time.hour.full', h)}`)
  parts.push(`${m} ${t('common.time.minute.full', m)}`)
  parts.push(`${s} ${t('common.time.second.full', s)}`)
  return parts.join(' ')
}

// Final elapsed time
const finalElapsed = computed(() => {
  if (gameStore.timerStartTime && gameStore.timerFinishTime) {
    return gameStore.timerFinishTime - gameStore.timerStartTime
  }
  return 0
})

const finalTimeDisplay = computed(() => formatTime(finalElapsed.value))

// Durée du jeu sélectionnée (15/30/60 min), affichée sans les secondes.
// Ex: "15 minutes", indépendamment du temps réellement écoulé.
const selectedDurationDisplay = computed(() => `${version.value} ${t('common.time.minute.full', Number(version.value))}`)

function isCurrent(entry: ScoreEntry): boolean {
  return entry.pseudo === pseudo.value
}

async function loadScores() {
  try {
    // Stop timer immediately when arriving on scores page
    gameStore.finishTimer()

    // Store score if a game was actually played (pseudo set + timer started)
    if (pseudo.value && pseudo.value.length > 0 && gameStore.timerStartTime) {
      await storeScore(pseudo.value, version.value)
    }

    todayScores.value = await getTodayScores(version.value)
    generalScores.value = await getGeneralScores(version.value)

    // Scroll to current user's score in both tables
    await nextTick()
    scrollToCurrentScore()
  }
  catch (e) {
    console.error('Failed to load scores:', e)
  }
}

function scrollToCurrentScore() {
  // Scroll to current user's row in today scores
  if (currentTodayRow.value) {
    currentTodayRow.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  // Scroll to current user's row in general scores
  if (currentGeneralRow.value) {
    currentGeneralRow.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

onMounted(loadScores)
</script>

<template>
  <div class="d-flex flex-column min-vh-100 position-relative">
    <div class="bg-tertiary d-flex justify-content-end position-absolute w-100 z-n1">
      <img
        id="congratulationImage"
        src="/game-assets/winners.png"
        :alt="$t('scores.alt_congratulationImage', { version })"
        class="victoire-image d-none sm:d-block"
      >
    </div>

    <main class="d-flex flex-row flex-grow-1 m-none lg:m-medium lg:ms-large">
      <div class="col-12 sm:col-8">
        <div class="p-none sm:px-xlarge sm:pt-xlarge mt-2xlarge mx-xlarge bg-primary">
          <div>
            <h2 class="mb-large fs-hxl scores-title" v-html="$t('scores.congratulations', { pseudo, finalTimeDisplay })" />

            <p class="fs-bl text-muted">
              {{ $t('scores.finalTime') }}
            </p>
            <ul class="fs-hs">
              <li>
                <p>{{ $t('scores.aventureType') }}</p>
              </li>
              <li aria-hidden="true">
                <p>{{ $t('scores.timeList') }} {{ selectedDurationDisplay }}</p>
              </li>
              <li class="visually-hidden">
                {{ selectedDurationDisplay }}
              </li>
              <li aria-hidden="true">
                <p>{{ $t('scores.defeciencyList') }}  {{ selectedCategories.join(' et ') }}</p>
              </li>
            </ul>

            <div class="alert alert-message alert-info me-large mb-large">
              <div class="alert-icon" />
              <div class="alert-container">
                <div class="alert-text-container">
                  <p class="alert-label">
                    {{ $t('scores.toKnowMore') }}
                  </p>
                  <a
                    :href="$t('scores.link')"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="alert-link fw-bold"
                  >{{ $t('scores.nameLink') }}</a>
                </div>
              </div>
            </div>

            <a href="./" class="btn btn-default">{{ $t('scores.newAdventure') }}</a>
          </div>

          <!-- Score tables -->
          <h3 class="section-border my-medium fs-hs fw-bold">
            {{ $t('scores.tabTitle') }}
          </h3>
          <div class="d-flex flex-column sm:flex-row gap-medium">
            <!-- Today -->
            <div class="border col-12 sm:col-9">
              <h4 class="my-medium mx-large fs-hs fw-bold">
                {{ $t('scores.todayTitle') }}
              </h4>
              <div class="scrollable-table-container position-relative mx-large">
                <table class="table">
                  <tbody>
                    <tr
                      v-for="(entry, index) in todayScores"
                      :key="`today-${index}`"
                      :ref="(el) => { if (isCurrent(entry)) currentTodayRow = el as HTMLElement }"
                      :class="{ 'current-score': isCurrent(entry) }"
                    >
                      <td class="text-start py-small" :class="{ current: isCurrent(entry) }">
                        <p class="mb-none fw-bold" :class="{ 'fs-bl': isCurrent(entry) }">
                          {{ entry.pseudo }}
                        </p>
                        <p class="mb-none fs-bm text-muted">
                          <span aria-hidden="true">{{ formatTime2(entry.timer) }}</span>
                          <span class="visually-hidden">{{ formatTimeA11y(entry.timer) }}</span>
                        </p>
                      </td>
                      <td class="py-small text-end align-middle" :class="{ current: isCurrent(entry) }">
                        <span v-if="(index + 1) <= 3" class="rank-badge rounded-pill fw-bold">★ {{ index + 1 }}</span>
                        <span v-else>{{ index + 1 }}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- General -->
            <div class="border col-12 sm:col-9 mb-large sm:mb-none">
              <h4 class="my-medium mx-large fs-hs fw-bold">
                {{ $t('scores.generalTitle') }}
              </h4>
              <div class="scrollable-table-container position-relative mx-large">
                <table class="table">
                  <tbody>
                    <tr
                      v-for="(entry, index) in generalScores"
                      :key="`general-${index}`"
                      :ref="(el) => { if (isCurrent(entry)) currentGeneralRow = el as HTMLElement }"
                      :class="{ 'current-score': isCurrent(entry) }"
                    >
                      <td class="text-start py-small" :class="{ current: isCurrent(entry) }">
                        <p class="mb-none fw-bold" :class="{ 'fs-bl': isCurrent(entry) }">
                          {{ entry.pseudo }}
                        </p>
                        <p class="mb-none fs-bm text-muted">
                          <span aria-hidden="true">{{ formatTime2(entry.timer) }}</span>
                          <span class="visually-hidden">{{ formatTimeA11y(entry.timer) }}</span>
                        </p>
                      </td>
                      <td class="text-end align-middle" :class="{ current: isCurrent(entry) }">
                        <span class="rank-badge rounded-pill fw-bold">
                          <template v-if="(index + 1) <= 3">★ </template>
                          {{ index + 1 }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.scrollable-table-container {
  max-height: 400px;
  overflow-y: auto;
}

.scores-title {
  font-size: 2rem;
}

.section-border::after {
  content: "";
  display: block;
  width: 40px;
  height: 7px;
  margin-top: 8px;
  background-color: var(--bs-color-surface-brand-primary);
}

.rank-badge {
  display: inline-block;
  padding: 6.8px 10.3px;
  background-color: var(--bs-color-bg-secondary);
  color: var(--bs-color-content-default);
}

.current-score {
  border: 3px solid var(--bs-color-surface-brand-primary);
}

.current-score .rank-badge {
  background-color: var(--bs-color-always-black);
  color: var(--bs-color-always-white);
}

.current {
  background-color: transparent !important;
  color: var(--bs-color-content-default) !important;
  font-size: 1rem;
}

.current p {
  color: #414141 !important;
}

li::marker {
  color: var(--bs-color-content-default);
}

/* Tablet: from sm (480px) to lg (1024px) */
@media (min-width: 480px) and (max-width: 1023.98px) {
  .victoire-image {
    width: 40%;
  }

  .scores-title {
    font-size: 1.5rem;
  }
}
</style>
