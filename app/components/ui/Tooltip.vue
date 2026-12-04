<!-- Tota11y Lost - Composant Tooltip réutilisable (basé sur le tooltip Boosted) -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later / Copyright (c) Orange SA -->
<script setup lang="ts">
interface BoostedTooltip {
  tip: HTMLElement | null
  show: () => void
  hide: () => void
  dispose: () => void
}

const props = withDefaults(defineProps<{
  text: string
  label: string
  placement?: 'right-start' | 'left-start' | 'bottom' | 'left-end'
  interactive?: boolean
  directionNavigation?: 'right' | 'left' | 'up' | 'down'
  offset?: [number, number]
}>(), {
  placement: 'right-start',
  interactive: true,
  offset: () => [0, 10],
})

const trigger = ref<HTMLElement | null>(null)
const contentEl = ref<HTMLElement | null>(null)

let tooltip: BoostedTooltip | null = null
let hideTimer: ReturnType<typeof setTimeout> | undefined
let isUnmounted = false

const show = () => {
  clearTimeout(hideTimer)
  if (!tooltip?.tip?.classList.contains('show')) tooltip?.show()
}

const hide = () => {
  hideTimer = setTimeout(() => tooltip?.hide(), 100)
}

const close = () => {
  clearTimeout(hideTimer)
  tooltip?.hide()
}

onMounted(async () => {
  // @ts-expect-error Boosted ne fournit pas de types
  const { default: Tooltip } = await import('boosted/js/dist/tooltip')

  if (isUnmounted || !trigger.value) return
  const el = trigger.value

  tooltip = new Tooltip(el, {
    title: contentEl.value,
    html: true,
    placement: props.placement.split('-')[0],
    container: el.closest('[data-tooltip-container]') ?? 'body',
    customClass: 'app-tooltip',
    trigger: 'manual',
    animation: false,
    popperConfig: {
      placement: props.placement,
      modifiers: [
        { name: 'offset', options: { offset: props.offset } },
        { name: 'flip', enabled: false },
        { name: 'preventOverflow', enabled: false },
      ],
    },
  })

  // La bulle reste ouverte quand on la survole
  if (props.interactive) {
    el.addEventListener('inserted.bs.tooltip', () => {
      tooltip?.tip?.addEventListener('mouseenter', show)
      tooltip?.tip?.addEventListener('mouseleave', hide)
    })
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  clearTimeout(hideTimer)
  tooltip?.dispose()
})
</script>

<template>
  <button
    ref="trigger"
    type="button"
    class="btn btn-minimal btn-icon tooltip-trigger bg-always-white text-always-black"
    @mouseenter="show"
    @mouseleave="hide"
    @focus="show"
    @blur="hide"
    @keydown.esc="close"
  >
    <slot>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle
          cx="12"
          cy="12"
          r="10"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        />
        <path
          d="M12 11v6M12 7.5v.01"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
    </slot>
    <span class="visually-hidden">{{ label }}</span>
  </button>
  <span hidden>
    <span ref="contentEl">
      <span>{{ text }}</span>
      <svg
        v-if="directionNavigation"
        class="tooltip-arrow-icon"
        :class="`tooltip-arrow-icon--${directionNavigation}`"
        viewBox="0 0 1344 960"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill-rule="evenodd"
          d="M475,300H1225a75.22,75.22,0,0,1,75,75V625a75.22,75.22,0,0,1-75,75H475V925L127.138,567.862l0,0A98.064,98.064,0,0,1,100,500h0a98.066,98.066,0,0,1,27.141-67.857l0,0L475,75V300Z"
          transform="scale(.96)"
          fill="currentColor"
        />
      </svg>
    </span>
  </span>
</template>

<style scoped>
.btn.btn-icon.tooltip-trigger {
  --bs-btn-padding-start: 0;
  --bs-btn-padding-end: 0;
  --bs-btn-padding-y: 0;
  --bs-btn-min-width: 0;
  --bs-btn-min-height: 0;
  border-radius: 50%;
}

.tooltip-arrow-icon {
  width: 2em;
  height: 1.5em;
  color: var(--bs-color-content-brand-primary);
}

/* Orientation de la flèche */
.tooltip-arrow-icon--left  { transform: rotate(0deg); }
.tooltip-arrow-icon--up    { transform: rotate(90deg); }
.tooltip-arrow-icon--right { transform: rotate(180deg); }
.tooltip-arrow-icon--down  { transform: rotate(270deg); }
</style>

<style>
.app-tooltip .tooltip-inner {
  max-width: 300px;
  padding: 10px 15px;
  font-size: var(--bs-font-size-body-large);
  font-weight: 400;
  text-align: center;
  white-space: pre-line;
  background-color: var(--bs-color-surface-primary);
  border: 1px solid var(--bs-color-content-default);
  cursor: help;
}

.app-tooltip .tooltip-arrow {
  display: none;
}
</style>
