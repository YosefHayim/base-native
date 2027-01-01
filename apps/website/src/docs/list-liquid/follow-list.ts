import type { MarkerStrength } from 'touchmade/moving-marker-shape'

import { createListFolds } from './list-folds'
import { createListMark, type RowPlace } from './list-mark'

interface ListParts {
  list: HTMLElement
  markNode: HTMLElement
}

export interface ListMotion {
  isMotionReduced: boolean
  strength: MarkerStrength
  // In a calm app the same movement takes longer.
  timeScale: number
}

interface MousePlace {
  x: number
  y: number
}

const ROW = 'a,[aria-expanded]'
const ROW_OR_GROUP = 'a,[data-testid=list-section]'
const FIRST_FRAME_SECONDS = 1 / 60

// One highlight for the whole list. It goes to the row under the mouse, else to
// the row with the visible focus, else back to the page that is open.
export function followList({ list, markNode }: ListParts, motion: ListMotion) {
  const mark = createListMark(markNode)
  const folds = createListFolds(list)
  let mouse: MousePlace | null = null
  let goalRow: HTMLElement | null = null
  let isAtRow = false
  let lastScrollTop = list.scrollTop
  let lastFrameTime: number | null = null
  let nextFrame = 0

  function readPlace(row: HTMLElement): RowPlace {
    const rowEdges = row.getBoundingClientRect()
    const listEdges = markNode.parentElement?.getBoundingClientRect()
    const swelling = folds.readSwellingOf(row)

    return {
      top: rowEdges.top - (listEdges?.top ?? 0),
      height: rowEdges.height + swelling,
    }
  }

  function isInView(row: HTMLElement): boolean {
    const rowEdges = row.getBoundingClientRect()
    const listEdges = list.getBoundingClientRect()

    return (
      row.checkVisibility({ visibilityProperty: true }) &&
      rowEdges.bottom > listEdges.top &&
      rowEdges.top < listEdges.bottom
    )
  }

  function findRow(): HTMLElement | null {
    if (mouse != null) {
      const part = document.elementFromPoint(mouse.x, mouse.y)
      const row = part?.closest<HTMLElement>(ROW)

      if (row != null && list.contains(row)) {
        return row
      }

      // Between two rows it stays with the last one.
      if (goalRow?.isConnected == true && isInView(goalRow)) {
        return goalRow
      }
    }

    const focusedRow = list.querySelector<HTMLElement>(':focus-visible')
    const currentRow = list.querySelector<HTMLElement>('a[aria-current]')

    if (focusedRow != null) {
      return focusedRow
    }

    if (currentRow != null && isInView(currentRow)) {
      return currentRow
    }

    return null
  }

  function goToRow() {
    const row = findRow()

    if (row != goalRow) {
      isAtRow = false
    }

    goalRow = row

    if (row == null) {
      mark.show(false)

      return
    }

    const markMiddle = mark.readMiddle()
    const seenTop = list.scrollTop
    const seenBottom = seenTop + list.clientHeight
    const isOutOfView =
      markMiddle != null && (markMiddle < seenTop || markMiddle > seenBottom)

    // It never flies in from a place that nobody sees.
    if (isOutOfView) {
      mark.show(false)
    }

    mark.show(true)
    mark.showCurrent(row.ariaCurrent != null)

    if (motion.isMotionReduced) {
      mark.rest(readPlace(row))

      return
    }

    startMoving()
  }

  function startMoving() {
    if (nextFrame == 0) {
      lastFrameTime = null
      nextFrame = requestAnimationFrame(drawFrame)
    }
  }

  function drawFrame(frameTime: number) {
    const seconds = readSeconds(frameTime) / motion.timeScale
    const wereFolding = folds.areMoving()

    nextFrame = 0

    if (wereFolding) {
      folds.move(seconds)
    }

    // Other rows stand under the mouse now.
    if (wereFolding && folds.areMoving() == false) {
      goToRow()
    }

    if (goalRow != null) {
      moveMark(goalRow, seconds)
    }

    const isMoving = goalRow != null && isAtRow == false

    if (isMoving || folds.areMoving()) {
      nextFrame = requestAnimationFrame(drawFrame)
    }
  }

  function moveMark(row: HTMLElement, seconds: number) {
    const place = readPlace(row)
    const isCarried = isAtRow && folds.areMoving() && row.ariaExpanded == null

    // A group above opens and takes the row along, and the highlight with it.
    if (isCarried) {
      mark.rest(place)

      return
    }

    isAtRow = mark.move({ place, strength: motion.strength, seconds })
  }

  // At first it lies under the page that is open, where nobody sees it.
  function startAtRest() {
    goToRow()

    if (goalRow != null) {
      mark.rest(readPlace(goalRow))
    }
  }

  function readSeconds(frameTime: number): number {
    const lastTime = lastFrameTime

    lastFrameTime = frameTime

    if (lastTime == null) {
      return FIRST_FRAME_SECONDS
    }

    return (frameTime - lastTime) / 1000
  }

  function followMouse({ pointerType, clientX, clientY }: PointerEvent) {
    if (pointerType != 'mouse') {
      return
    }

    mouse = { x: clientX, y: clientY }

    if (findRow() != goalRow) {
      goToRow()
    }
  }

  function forgetMouse() {
    mouse = null
    goToRow()
  }

  function followScroll() {
    const scrolledBy = list.scrollTop - lastScrollTop

    lastScrollTop = list.scrollTop

    if (mouse != null && goalRow != null) {
      mark.stayInPlace(scrolledBy)
      goToRow()
    }
  }

  // A group was pressed, and the page already has its final layout.
  function foldGroup(section: HTMLElement, isOpen: boolean) {
    const scrollTopBefore = lastScrollTop

    lastScrollTop = list.scrollTop

    if (motion.isMotionReduced) {
      goToRow()

      return
    }

    folds.start({ section, isOpen, scrollTopBefore })
    goToRow()
    startMoving()
  }

  // The filter shows other rows, or another page is open.
  function lookAgain(changes: MutationRecord[]) {
    if (changes.some(hasOtherRows)) {
      folds.stop()
    }

    goToRow()
  }

  const changeWatch = new MutationObserver(lookAgain)

  changeWatch.observe(list, {
    subtree: true,
    childList: true,
    attributeFilter: ['aria-current'],
  })

  startAtRest()
  list.addEventListener('pointermove', followMouse)
  list.addEventListener('pointerleave', forgetMouse)
  list.addEventListener('scroll', followScroll, { passive: true })
  list.addEventListener('focusin', goToRow)
  list.addEventListener('focusout', goToRow)

  function stop() {
    cancelAnimationFrame(nextFrame)
    changeWatch.disconnect()
    folds.stop()
    list.removeEventListener('pointermove', followMouse)
    list.removeEventListener('pointerleave', forgetMouse)
    list.removeEventListener('scroll', followScroll)
    list.removeEventListener('focusin', goToRow)
    list.removeEventListener('focusout', goToRow)
  }

  return { foldGroup, stop }
}

function hasOtherRows({ addedNodes, removedNodes }: MutationRecord): boolean {
  return [...addedNodes, ...removedNodes].some(function isRow(node) {
    return node instanceof HTMLElement && node.matches(ROW_OR_GROUP)
  })
}
