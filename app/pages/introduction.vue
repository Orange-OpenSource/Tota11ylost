<!-- Tota11y Lost - FALC Page -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (c) Orange SA -->
<script setup lang="ts">
definePageMeta({ layout: 'without-footer', title: 'falc.tabTitle' })

type PageState = 'introduction' | 'quiz' | 'summary'

const pageState = ref<PageState>('introduction')
const { goToNextPage } = useNextPage()

async function changePageState(state: PageState) {
  pageState.value = state
  await nextTick()
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <main class="fs-hm px-none py-large lg:p-2xlarge mx-auto falc-page d-flex flex-column gap-small">
    <GameHeader :page-title="$t('falc.intro.introductionHeading')" />
    <FalcIntro v-if="pageState === 'introduction'" @start="changePageState('quiz')" />
    <FalcQuiz v-else-if="pageState === 'quiz'" @finished="changePageState('summary')" />
    <FalcSummary v-else @next="goToNextPage" />
  </main>
</template>

<style lang="scss" src="~/assets/styles/game-falc.scss"></style>
