<script setup lang="ts">
const route = useRoute()
const gameStore = useGameStore()
</script>

<template>
  <header>
    <!-- Language switcher at the top -->
    <LanguageSwitch />
    <div class="bg-always-black py-xsmall md:d-flex md:align-items-center">
      <div class="container-fluid my-medium d-flex justify-content-between align-items-center gap-medium flex-fill md:pe-none">
        <div class="d-flex align-items-center md:align-items-end gap-medium">
          <img
            src="/game-assets/orange-logo-responsive.svg"
            class="header-logo"
            alt="Orange"
          >
          <h1 class="fs-hl m-none text-always-white">
            {{ $t('common.banner.title') }}
          </h1>
        </div>
        <!-- Timer Display -->
        <GameTimer v-if="route.name !== 'index' && route.name !== 'scores'" class="flex-shrink-0" />
      </div>
      <!-- Session code: below the title on mobile, after the timer from md (same order in the DOM and on screen) -->
      <div
        v-if="route.name !== 'index' && gameStore.sessionCode"
        class="container-fluid w-auto flex-shrink-0 mb-small md:mb-none md:ps-medium"
        :class="{ 'md:pe-3xlarge': route.name === 'scores' }"
      >
        <p class="tag m-none d-inline-flex align-items-center gap-xsmall bg-always-black text-always-white text-wrap text-break">
          <!-- Mobile: key icon with a hidden label, then the code -->
          <span class="md:d-none d-inline-flex align-items-center gap-xsmall">
            <svg
              class="session-code-icon"
              viewBox="0 0 960 960"
              aria-hidden="true"
              focusable="false"
            >
              <g transform="scale(.96)">
                <path fill="currentColor" fill-rule="evenodd" d="M900.111,772.24a25,25,0,0,0-7.1-20.714L596.339,454.778a29.9,29.9,0,0,1-7.411-30.049,250.076,250.076,0,0,0,11.329-75.84C599.613,210.253,485.127,98,346.541,100c-136.27,1.97-246.153,112.981-246.348,249.71C100,484.949,212.267,598.7,347.458,600.164a250.447,250.447,0,0,0,62.991-7.3,23.658,23.658,0,0,1,22.373,6.322l50.565,50.579A44.166,44.166,0,0,0,514.621,662.7h70.5A16.484,16.484,0,0,1,601.6,679.19v50.4c0,11.4,5.26,20.644,16.658,20.644h67.184a14.829,14.829,0,0,1,14.827,14.832v64.984A28.112,28.112,0,0,0,708.5,849.93l43.063,43.075a46.883,46.883,0,0,0,23.716,7.295H875.3a25.08,25.08,0,0,0,25-25.01V775.249A24.917,24.917,0,0,0,900.111,772.24ZM200.219,276.472a75.011,75.011,0,1,1,73.573,73.592A75.022,75.022,0,0,1,200.219,276.472ZM639.94,614.859l-82.379-82.4a17.733,17.733,0,0,1,2.044-26.769c6.732-4.98,17.322-3.88,23.243,2.043l82.1,82.117,172.848,172.9a17.734,17.734,0,0,1-1.729,26.532,17.957,17.957,0,0,1-23.572-1.82l-12.2-12.207Z" />
              </g>
            </svg>
            <span class="visually-hidden">{{ $t('common.sessionCodeBadge.iconLabel') }}</span>
            {{ gameStore.sessionCode }}
          </span>
          <!-- Desktop: full visible label -->
          <span class="d-none md:d-inline">{{ $t('common.sessionCodeBadge.label', { code: gameStore.sessionCode }) }}</span>
        </p>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.header-logo {
  width: 40px;
}

.session-code-icon {
  width: 1.25em;
  height: 1.25em;
}

@media (min-width: 736px) {
  .header-logo {
    width: 60px;
  }
}
</style>
