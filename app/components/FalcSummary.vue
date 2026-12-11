<!-- Tota11y Lost - FALC Summary -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (c) Orange SA -->
<script setup lang="ts">
const emit = defineEmits<{ next: [] }>()
</script>

<template>
  <section class="d-flex flex-column gap-xlarge mx-large">
    <h3 class="falc-section-title fs-hl m-none">
      {{ $t('falc.summary.title') }}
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
          {{ $t('falc.summary.rule1') }}
        </li>
        <li class="fs-bl">
          {{ $t('falc.summary.rule2') }}
        </li>
        <li class="fs-bl">
          {{ $t('falc.summary.rule3') }}
        </li>
      </ul>
    </div>
    <button type="button" class="btn btn-strong align-self-start falc-next-button" @click="emit('next')">
      {{ $t('falc.nextTest') }}
    </button>
  </section>
</template>

<style scoped lang="scss">
.falc-next-button {
  font-size: var(--bs-font-size-label-medium);
  line-height: var(--bs-font-line-height-label-medium);
}

@media (max-width: 735.98px) {
  .falc-next-button {
    --bs-btn-padding-start: 16px;
    --bs-btn-padding-end: 16px;
  }
}

@media (min-width: 736px) {
  .falc-next-button {
    font-size: var(--bs-font-size-label-large);
    line-height: var(--bs-font-line-height-label-large);
  }
}
</style>
