<!-- Tota11y Lost - Puzzle Game (Motor Impairment Simulation) -->
<!-- SPDX-License-Identifier: AGPL-3.0-or-later / Copyright (c) Orange SA -->
<script setup lang="ts">
import type { PuzzlePiece } from '~/composables/usePuzzleDrag'

definePageMeta({ layout: 'without-footer', title: 'puzzleGame.tabTitle' })
const boardRef = ref<HTMLElement | null>(null)

const { goToNextPage } = useNextPage()

// Puzzle image config
const IMAGE_SRC = '/game-assets/puzzle/MULTI-SCREEN_RGB.png'
const COLS = 2
const ROWS = 2
const MAX_PIECE_SIZE = 200

// Wide screens: the pieces are staged in the 4 corners, left and right of the grid.
// Narrow screens: they are staged above and below it, and they shrink to fit the width.
const WIDE_CORNER_INSET = 40
const NARROW_CORNER_INSET = 8
const NARROW_GAP = 16 // space between a row of pieces and the target grid
const WIDE_CONTAINER_H = 550
const WIDE_MIN_WIDTH = 2 * COLS * MAX_PIECE_SIZE + 2 * WIDE_CORNER_INSET // 880px

// Only the width will be measured: the height is computed from it
const containerWidth = ref(900)

const isWide = computed(() => containerWidth.value >= WIDE_MIN_WIDTH)
const cornerInset = computed(() => (isWide.value ? WIDE_CORNER_INSET : NARROW_CORNER_INSET))
const pieceSize = computed(() => {
  if (isWide.value) return MAX_PIECE_SIZE
  const available = (containerWidth.value - 2 * cornerInset.value) / COLS
  return Math.min(MAX_PIECE_SIZE, Math.floor(available))
})
const boardWidth = computed(() => COLS * pieceSize.value)
const boardHeight = computed(() => ROWS * pieceSize.value)
// Narrow screens: a row of pieces, the grid, then another row of pieces
const containerHeight = computed(() => (isWide.value
  ? WIDE_CONTAINER_H
  : boardHeight.value + 2 * (pieceSize.value + NARROW_GAP + cornerInset.value)))

// Grid is centered both horizontally and vertically in the section
const gridOffsetX = computed(() => (containerWidth.value - boardWidth.value) / 2)
const gridOffsetY = computed(() => (containerHeight.value - boardHeight.value) / 2)

const CORNER_JITTER = 15 // small random offset so corner positions aren't identical every time

// Measure the real rendered width of the puzzle section.
// The height is not measured: it is computed by containerHeight.
function measureContainer() {
  const el = boardRef.value
  if (!el) return
  containerWidth.value = el.clientWidth
}
// Target position of a piece in the centered grid
function targetX(id: number) {
  return gridOffsetX.value + pieceCol(id) * pieceSize.value
}
function targetY(id: number) {
  return gridOffsetY.value + pieceRow(id) * pieceSize.value
}
// Generate the pieces with their target positions (2×2 grid, centered in the section)
function createPieces(): PuzzlePiece[] {
  const targets: PuzzlePiece[] = []
  for (let id = 0; id < COLS * ROWS; id++) {
    targets.push({
      id,
      x: 0,
      y: 0,
      targetX: targetX(id),
      targetY: targetY(id),
      locked: false,
    })
  }
  return targets
}

// The 4 corner slots pieces are shuffled into (top-left, top-right, bottom-left, bottom-right)
function getCornerSlots() {
  const left = cornerInset.value
  const top = cornerInset.value
  const right = containerWidth.value - pieceSize.value - cornerInset.value
  const bottom = containerHeight.value - pieceSize.value - cornerInset.value
  return [
    { x: left, y: top },
    { x: right, y: top },
    { x: left, y: bottom },
    { x: right, y: bottom },
  ]
}

// Shuffle pieces into the 4 corners, farthest possible from the centered target grid
function shufflePieces(pieces: PuzzlePiece[]) {
  const shuffled = [...pieces].sort(() => Math.random() - 0.5)
  const corners = getCornerSlots()

  shuffled.forEach((p, i) => {
    const corner = corners[i % corners.length]!
    p.x = corner.x + (Math.random() - 0.5) * CORNER_JITTER
    p.y = corner.y + (Math.random() - 0.5) * CORNER_JITTER
  })
}

const pieces = reactive(createPieces())
shufflePieces(pieces)

const gaugeValue = ref(100)
const completed = ref(false)

const {
  gripGauge,
  activePiece,
  startDrag,
  updatePointer,
  releasePiece,
  applyHint,
} = usePuzzleDrag({
  snapRadius: 30,
  onSnap(_piece) {
    // Could add sound effect here
  },
  onComplete() {
    completed.value = true
  },
  onGaugeUpdate(value) {
    gaugeValue.value = value
  },
  onDrop(_piece) {
    // Piece silently returns to start — no special feedback
  },
})

// Sync reactive gauge from composable
watchEffect(() => {
  gaugeValue.value = gripGauge.value
})

// Pointer handlers
function onPointerDown(e: PointerEvent, piece: PuzzlePiece) {
  if (piece.locked || completed.value) return
  const board = boardRef.value
  if (!board) return
  const rect = board.getBoundingClientRect()
  startDrag(piece, e.clientX - rect.left, e.clientY - rect.top)
  ;(e.target as HTMLElement)?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  const board = boardRef.value
  if (!board) return
  const rect = board.getBoundingClientRect()
  updatePointer(e.clientX - rect.left, e.clientY - rect.top)
}

function onPointerUp() {
  releasePiece(pieces)
}

// Hints
function onHint(index: number) {
  applyHint(index)
}

// Grid position for clip-path (row, col from piece id)
function pieceRow(id: number) {
  return Math.floor(id / COLS)
}
function pieceCol(id: number) {
  return id % COLS
}
// Recompute the grid target of every piece against the current section size.
// Locked pieces follow the grid; unlocked, non-dragged pieces are re-shuffled
// into the (possibly moved) corners.
function placePieces() {
  const toReshuffle: PuzzlePiece[] = []
  pieces.forEach((p) => {
    p.targetX = targetX(p.id)
    p.targetY = targetY(p.id)
    if (p.locked) {
      p.x = p.targetX
      p.y = p.targetY
    }
    else if (activePiece.value?.id !== p.id) {
      toReshuffle.push(p)
    }
  })
  shufflePieces(toReshuffle)
}
function onWindowResize() {
  measureContainer()
  placePieces()
}

onMounted(async () => {
  await nextTick()
  // Now that the page is displayed, measure the real width and place the pieces
  onWindowResize()
  window.addEventListener('resize', onWindowResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize)
})
</script>

<template>
  <div class="puzzle-game fs-hm mw-none min-vh-100 overflow-hidden">
    <GameHeader :page-title="$t('puzzleGame.pageTitle')" />

    <main class="py-xlarge">
      <div class="mx-large">
        <h3 class="my-small">
          {{ $t('puzzleGame.descriptionHeading') }}
        </h3>
        <p class="fs-hm">
          {{ $t('puzzleGame.descriptionText1') }}
        </p>
        <h3>{{ $t('puzzleGame.userTypeHeading') }}</h3>
        <p class="fs-hm">
          {{ $t('puzzleGame.userTypeText') }}
        </p>
        <h3>{{ $t('puzzleGame.rulesHeading') }}</h3>
        <ul>
          <li>{{ $t('puzzleGame.rule1') }}</li>
          <li>{{ $t('puzzleGame.rule2') }}</li>
        </ul>
      </div>

      <!-- Puzzle zone: gauge aligned above the centered target grid, spaced from the instructions -->
      <div class="mt-3xlarge mx-large d-flex flex-column">
        <div
          class="grip-gauge-container w-100 d-flex flex-wrap md:flex-nowrap align-items-center gap-small row-gap-xsmall mx-auto mb-large"
          role="progressbar"
          :aria-valuenow="Math.round(gaugeValue)"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="$t('puzzleGame.gripGauge')"
        >
          <p class="col-12 md:col-auto fw-bold fs-bm text-nowrap text-center md:text-start m-none">
            {{ $t('puzzleGame.gripGauge') }}
          </p>
          <div class="grip-gauge-track flex-fill rounded-pill overflow-hidden">
            <div
              class="grip-gauge-fill h-100 rounded-pill"
              :style="{ width: gaugeValue + '%' }"
              :class="{
                'gauge-high': gaugeValue > 60,
                'gauge-medium': gaugeValue > 25 && gaugeValue <= 60,
                'gauge-low': gaugeValue <= 25,
              }"
            />
          </div>
          <p class="grip-gauge-value fw-bold fs-bm text-end m-none">
            {{ Math.round(gaugeValue) }}%
          </p>
        </div>

        <!-- Puzzle board: centered target grid with pieces staged near the 4 corners -->
        <div
          ref="boardRef"
          class="puzzle-board position-relative w-100 user-select-none"
          :style="{ height: containerHeight + 'px' }"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
        >
          <!-- Target grid outline: outer dashed frame + one internal line per boundary -->
          <div
            class="target-grid position-absolute "
            :style="{
              width: boardWidth + 'px',
              height: boardHeight + 'px',
              left: gridOffsetX + 'px',
              top: gridOffsetY + 'px',
            }"
          >
            <div
              v-for="c in COLS - 1"
              :key="'v-' + c"
              class="target-grid-line--v position-absolute top-0 bottom-0 translate-middle-x"
              :style="{ left: (c * 100 / COLS) + '%' }"
            />
            <div
              v-for="r in ROWS - 1"
              :key="'h-' + r"
              class="target-grid-line--h position-absolute start-0 end-0 translate-middle-y"
              :style="{ top: (r * 100 / ROWS) + '%' }"
            />
          </div>

          <!-- Puzzle pieces -->
          <div
            v-for="piece in pieces"
            :key="piece.id"
            class="puzzle-piece position-absolute overflow-hidden"
            :class="{
              'piece-locked': piece.locked,
              'piece-dragging': activePiece?.id === piece.id,
            }"
            :style="{
              width: pieceSize + 'px',
              height: pieceSize + 'px',
              left: piece.x + 'px',
              top: piece.y + 'px',
            }"
            :aria-label="$t('puzzleGame.pieceLabel', { n: piece.id + 1 })"
            @pointerdown="(e: PointerEvent) => onPointerDown(e, piece)"
          >
            <div
              class="w-100 h-100 pe-none"
              role="img"
              :aria-label="$t('puzzleGame.pieceImageLabel', { n: piece.id + 1 })"
              :style="{
                backgroundImage: `url(${IMAGE_SRC})`,
                backgroundSize: `${boardWidth}px ${boardHeight}px`,
                backgroundPosition: `-${pieceCol(piece.id) * pieceSize}px -${pieceRow(piece.id) * pieceSize}px`,
              }"
            />
          </div>
        </div>

        <!-- Victory message -->
        <div role="status">
          <p v-if="completed" class="victory-message text-center fw-bold p-medium m-none">
            {{ $t('puzzleGame.victory') }}
          </p>
        </div>
        <div v-if="completed" class="d-flex justify-content-center mb-large">
          <button type="button" class="mt-large btn btn-strong puzzle-next-button" @click="goToNextPage">
            {{ $t('puzzleGame.nextButton') }}
          </button>
        </div>
      </div>

      <div class="mx-large">
        <GameHints page-id="puzzleGame" large-text @hint="onHint" />
      </div>
    </main>
  </div>
</template>

<style lang="scss" scoped src="~/assets/styles/game-puzzle.scss"></style>
