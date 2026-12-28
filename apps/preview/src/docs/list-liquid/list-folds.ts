import { moveSpring, type Spring } from 'touchmade/moving-marker-shape'

import {
  hasArrived,
  readOpenFront,
  readRowLook,
  readShareOfWay,
  readShiftBelow,
  readSwelling,
} from './fold-shape'

interface ListRow {
  node: HTMLElement
  top: number
  shownOpacity: number
}

interface Fold {
  section: HTMLElement
  isOpen: boolean
  front: Spring
  start: number
  goal: number
  fullHeight: number
  rows: ListRow[]
  // How far the list moved by itself, because it became shorter than its place.
  jump: number
}

interface FoldedGroup {
  section: HTMLElement
  isOpen: boolean
  scrollTopBefore: number
}

export type ListFolds = ReturnType<typeof createListFolds>

// Softer than the highlight, because a whole list is heavier than one row.
const FOLD_SPRING = { stiffness: 170, damping: 1 }

const SECTION = '[data-testid=list-section]'

// The page gets its final layout at once. Then everything starts where it was
// and moves to its new place, only with transforms and opacity.
export function createListFolds(list: HTMLElement) {
  const folds = new Map<HTMLElement, Fold>()

  function start({ section, isOpen, scrollTopBefore }: FoldedGroup) {
    const group = section.querySelector<HTMLElement>('[role=group]')

    if (group == null) {
      return
    }

    const lastFold = folds.get(section)

    clearLooks()

    const scrollTop = stayInsideList()
    const fullHeight = group.scrollHeight
    const groupEdges = group.getBoundingClientRect()
    const listEdges = list.getBoundingClientRect()
    const jump = scrollTop - scrollTopBefore + readJumpNow(lastFold)
    const openFront = readOpenFront({
      fullHeight,
      heightInView: listEdges.bottom - groupEdges.top - jump,
    })

    let front: Spring = { at: 0, speed: 0 }
    let goal = openFront

    if (isOpen == false) {
      front = { at: openFront, speed: 0 }
      goal = 0
    }

    // A second press turns around from where everything is.
    if (lastFold != null) {
      front = lastFold.front
    }

    folds.set(section, {
      section,
      isOpen,
      front,
      start: front.at,
      goal,
      fullHeight,
      jump,
      rows: listRows(group),
    })
    draw()
  }

  // Rows that fold away still count as something to scroll to. So the list goes
  // now to where the browser would throw it at the end.
  function stayInsideList(): number {
    const page = list.firstElementChild

    if (page != null) {
      const longestWay = page.clientHeight - list.clientHeight

      list.scrollTop = Math.min(list.scrollTop, Math.max(longestWay, 0))
    }

    return list.scrollTop
  }

  function move(seconds: number) {
    for (const fold of folds.values()) {
      const { front, goal } = fold

      fold.front = moveSpring({
        spring: front,
        goal,
        ...FOLD_SPRING,
        seconds,
      })

      if (hasArrived(fold.front, goal)) {
        clearLooks()
        folds.delete(fold.section)
      }
    }

    draw()
  }

  function draw() {
    let shift = 0
    let jump = 0

    for (const fold of folds.values()) {
      jump += readJumpNow(fold)
    }

    for (const section of listSections()) {
      moveDown(section, jump + shift)

      const fold = folds.get(section)

      if (fold != null) {
        section.setAttribute('data-moving', 'true')
        showRows(fold)
        shift += readShiftBelow({ ...fold, front: fold.front.at })
      }
    }
  }

  function clearLooks() {
    for (const section of listSections()) {
      moveDown(section, 0)
    }

    for (const { section, rows } of folds.values()) {
      section.removeAttribute('data-moving')

      for (const row of rows) {
        row.shownOpacity = -1
        row.node.style.opacity = ''
        row.node.style.transform = ''
      }
    }
  }

  // Only the title that somebody pressed makes the highlight swell.
  function readSwellingOf(title: HTMLElement): number {
    const section = title.closest<HTMLElement>(SECTION)

    if (section == null || title.ariaExpanded == null) {
      return 0
    }

    const fold = folds.get(section)

    if (fold == null) {
      return 0
    }

    return readSwelling(readShare(fold))
  }

  function stop() {
    clearLooks()
    folds.clear()
  }

  function areMoving() {
    return folds.size > 0
  }

  function listSections() {
    return list.querySelectorAll<HTMLElement>(SECTION)
  }

  return { start, move, stop, areMoving, readSwellingOf }
}

function readShare({ front, start, goal }: Fold): number {
  return readShareOfWay({ front: front.at, start, goal })
}

function readJumpNow(fold: Fold | undefined): number {
  if (fold == null) {
    return 0
  }

  return fold.jump * (1 - readShare(fold))
}

function listRows(group: HTMLElement): ListRow[] {
  const groupTop = group.getBoundingClientRect().top
  const links = [...group.querySelectorAll<HTMLElement>('a')]

  return links.map(function measureRow(node) {
    const top = node.getBoundingClientRect().top - groupTop

    return { node, top, shownOpacity: -1 }
  })
}

function showRows({ rows, front }: Fold) {
  for (const row of rows) {
    const { opacity, lift } = readRowLook(row.top, front.at)

    // Most rows of a long group are out of sight and stay as they are.
    if (opacity != row.shownOpacity) {
      row.shownOpacity = opacity
      row.node.style.opacity = String(opacity)
      moveDown(row.node, lift)
    }
  }
}

function moveDown(node: HTMLElement, distance: number) {
  if (distance == 0) {
    node.style.transform = ''

    return
  }

  node.style.transform = `translateY(${distance}px)`
}
