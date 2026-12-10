<!-- Tota11y Lost - FALC Introduction -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (c) Orange SA -->
<script setup lang="ts">
const emit = defineEmits<{ start: [] }>()
</script>

<template>
  <div class="d-flex flex-column gap-4xlarge">
    <section class="d-flex flex-column gap-xlarge mx-large">
      <h3 class="falc-section-title fs-hl m-none">
        {{ $t('falc.intro.introductionHeading') }}
      </h3>

      <div class="d-flex flex-column gap-medium">
        <h4 class="m-none">
          {{ $t('falc.descriptionHeading') }}
        </h4>
        <p class="fs-bl m-none">
          {{ $t('falc.intro.descriptionText1') }}
        </p>
        <p class="fs-bl m-none">
          {{ $t('falc.intro.descriptionText2') }}
        </p>
      </div>

      <div class="d-flex flex-column gap-medium">
        <h4 class="m-none">
          {{ $t('falc.rulesHeading') }}
        </h4>
        <ul class="d-flex flex-column gap-medium m-none falc-rules-list">
          <li class="fs-bl">
            {{ $t('falc.intro.rule1') }}
          </li>
          <li class="fs-bl">
            {{ $t('falc.intro.rule2') }}
          </li>
          <li class="fs-bl">
            {{ $t('falc.intro.rule3') }}
          </li>
        </ul>
      </div>
    </section>

    <section class="d-flex flex-column gap-xlarge mx-large">
      <h3 class="falc-section-title fs-hl m-none">
        {{ $t('falc.intro.falcHeading') }}
      </h3>

      <div class="d-flex flex-column gap-small">
        <p class="fs-bl fw-bold m-none">
          {{ $t('falc.intro.falcSubtitle') }}
        </p>
        <p class="fs-bl m-none">
          <span class="d-block">{{ $t('falc.intro.falcText1') }}</span>
          <span class="d-block">{{ $t('falc.intro.falcText2') }}</span>
        </p>
      </div>

      <button type="button" class="btn btn-strong align-self-start" @click="emit('start')">
        {{ $t('falc.intro.startButton') }}
      </button>
    </section>
  </div>
</template>
