// Tota11y Lost - Contrast Simulation Composable
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) Orange SA
export const useContrast = () => {
  const DEFAULT_STEPS = [0.02, 0.025, 0.03, 0.035, 0.04, 0.045, 0.05, 0.055, 0.06, 0.065, 0.07, 0.075, 0.1, 0.15, 0.20, 0.25, 0.5, 1]
  const level = ref(0)
  const INTERVAL = 5_000
  const MAX_LEVEL = DEFAULT_STEPS.length - 1

  let interval: ReturnType<typeof setInterval> | undefined

  function increase() {
    level.value = Math.min(level.value + 1, MAX_LEVEL)
    if (level.value === MAX_LEVEL) clearInterval(interval)
  }

  onBeforeUnmount(() => {
    clearInterval(interval)
  })

  function darken(hex: string, ratio: number) {
    const value = parseInt(hex.replace('#', ''), 16)
    const r = Math.round(((value >> 16) & 255) * (1 - ratio))
    const g = Math.round(((value >> 8) & 255) * (1 - ratio))
    const b = Math.round((value & 255) * (1 - ratio))
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
 }
  function start() {
    clearInterval(interval)
    interval = setInterval(increase, INTERVAL)
  }

  function reset() {
    level.value = 0
    start()
  }

  const ratio = computed(() => DEFAULT_STEPS[level.value] ?? 1)
  const buttonStyle = computed(() => ({
    backgroundColor: '#FF7900',
    color: darken('#FF7900', ratio.value),
  }))

  return { buttonStyle, start, reset }
}
