import { type GlideChange, mixNumbers } from '../../hooks/use-glide'

// The part of a long row of places that the plot shows. While it glides, both
// numbers have decimals.
export interface ChartWindow {
  first: number
  count: number
}

interface WindowLabel {
  slot: number
  // 0 is gone, 1 is fully there.
  strength: number
}

export interface WindowView extends ChartWindow {
  labels: readonly WindowLabel[]
}

interface ViewRequest {
  shownWindow: ChartWindow
  labels: readonly string[]
  plotWidth: number
}

interface PlaceInWindow {
  slot: number
  shownWindow: ChartWindow
  plotWidth: number
}

const LETTER_WIDTH = 7.4
const LABEL_GAP = 12
const FADE_BEYOND_WINDOW = 24

export function describeWindowView({
  shownWindow,
  labels,
  plotWidth,
}: ViewRequest): WindowView {
  const labelStep = readLabelStep({ shownWindow, labels, plotWidth })
  const lastShown = shownWindow.first + shownWindow.count

  const shownLabels = Array.from(labels.keys())
    .filter(function isNamed(slot) {
      const isShown = slot >= shownWindow.first && slot < lastShown

      return isShown && slot % labelStep == 0
    })
    .filter(function fitsBeforeTheEnd(slot) {
      const center = readCenterInWindow({ slot, shownWindow, plotWidth })
      const nameEnd = center + guessWidth(labels[slot] ?? '') / 2

      // A name that is pulled back further would touch the one before it.
      return nameEnd - plotWidth <= LABEL_GAP / 2
    })
    .map(function showLabel(slot) {
      return { slot, strength: 1 }
    })

  return { ...shownWindow, labels: shownLabels }
}

// Every place has its name, or every second, third and so on. Counted from the
// first of all places, so the names stay when the window moves on.
export function readLabelStep({
  shownWindow,
  labels,
  plotWidth,
}: ViewRequest): number {
  const slotWidth = plotWidth / shownWindow.count
  let widestLabel = 0

  // Math.max(...widths) fails with a very long history.
  for (const label of labels) {
    widestLabel = Math.max(widestLabel, guessWidth(label))
  }

  // Until the width is known nobody can say which names fit.
  if (slotWidth <= 0) {
    return Math.max(1, shownWindow.count)
  }

  return Math.ceil((widestLabel + LABEL_GAP) / slotWidth)
}

export function guessWidth(words: string): number {
  return words.length * LETTER_WIDTH
}

// The old names are gone at half time and the new ones come after it, so two
// names never stand on top of each other.
export function mixWindowViews({
  from,
  to,
  share,
}: GlideChange<WindowView>): WindowView {
  const leaving = Math.min(1, share * 2)
  const arriving = Math.max(0, share * 2 - 1)

  const knownLabels = from.labels.map(function moveKnownLabel(label) {
    if (hasLabel(to, label.slot)) {
      return {
        slot: label.slot,
        strength: mixNumbers({ from: label.strength, to: 1, share }),
      }
    }

    return { slot: label.slot, strength: label.strength * (1 - leaving) }
  })

  const arrivingLabels = to.labels
    .filter(function isNew(label) {
      return hasLabel(from, label.slot) == false
    })
    .map(function fadeIn(label) {
      return { slot: label.slot, strength: arriving }
    })

  return {
    first: mixNumbers({ from: from.first, to: to.first, share }),
    count: mixNumbers({ from: from.count, to: to.count, share }),
    labels: [...knownLabels, ...arrivingLabels],
  }
}

function hasLabel(view: WindowView, slot: number): boolean {
  return view.labels.some(function isSameSlot(label) {
    return label.slot == slot
  })
}

export function readCenterInWindow({
  slot,
  shownWindow,
  plotWidth,
}: PlaceInWindow): number {
  const slotWidth = plotWidth / shownWindow.count

  return (slot + 0.5 - shownWindow.first) * slotWidth
}

export function isSlotInSight(slot: number, shownWindow: ChartWindow): boolean {
  const startsBeforeEnd = slot < shownWindow.first + shownWindow.count
  const endsAfterStart = slot + 1 > shownWindow.first

  return startsBeforeEnd && endsAfterStart
}

// A name that leaves the plot is gone before it reaches something else.
export function fadeBesideWindow(center: number, plotWidth: number): number {
  const beyond = Math.max(-center, center - plotWidth)

  return Math.min(1, Math.max(0, 1 - beyond / FADE_BEYOND_WINDOW))
}
