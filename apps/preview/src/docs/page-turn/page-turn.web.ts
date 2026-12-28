import { glideDevices } from './device-glide'
import { drawParts, holdParts, readDrawnParts } from './drawn-parts'
import {
  keepLargestParts,
  matchParts,
  type Part,
  pickOldScreen,
  standStill,
} from './moving-parts'
import {
  findLivePage,
  listShownScreens,
  takePictureOfPage,
} from './page-picture'
import { readParts } from './read-parts'
import { planArrival, QUIET_TIME } from './turn-times'

export const PAGE_TURN_ID = 'page-turn'

const FADE_TIME = 200
// The component takes over while the last parts still settle.
const COMPONENT_COMES_AT = 370
const COMPONENT_APPEARS = 240

const MOST_PARTS_ON_SCREEN = 36
const MOST_PARTS_OF_PAGE = 60

// The words of the stage that belong to one component only.
const WORDS_OF_COMPONENT = '#stage-description,#stage-command'

export interface AskedPage {
  pathname: string
  title: string | undefined
}

type Moment = 'quiet' | 'waiting' | 'lost' | 'arriving'

interface PageTurn {
  moment: Moment
  askedAt: number
  // The page that is left. It covers the new one until that one is ready.
  picture: HTMLElement
  // The parts that build the next component, once they have come apart.
  partsPlace: HTMLElement | null
}

let currentTurn: PageTurn | null = null
let nextStep: ReturnType<typeof setTimeout> | undefined
let nextFrame = 0

// Another press may come at any moment, even just before the page turns.
function cancelNextStep() {
  clearTimeout(nextStep)
  cancelAnimationFrame(nextFrame)
}

// The old page still stands when this is called, for the last time.
export function keepOldPage() {
  const layer = document.getElementById(PAGE_TURN_ID)
  const livePage = findLivePage()

  if (layer == null || livePage == null) {
    return
  }

  // Nobody has seen the page that was asked for in between.
  if (currentTurn != null && currentTurn.moment != 'arriving') {
    return
  }

  cancelNextStep()

  const partsPlace = currentTurn?.partsPlace ?? null

  if (partsPlace != null) {
    holdParts(partsPlace)
  }

  currentTurn = {
    moment: 'quiet',
    askedAt: performance.now(),
    picture: takePictureOfPage(livePage, layer),
    partsPlace,
  }
}

// Most pages come before anybody sees a wait. Only then the old page comes
// apart.
export function waitForPage(page: AskedPage) {
  if (currentTurn == null) {
    return
  }

  cancelNextStep()

  const turn = currentTurn

  if (turn.moment != 'quiet') {
    showWait(turn, page)

    return
  }

  const quietUntil = turn.askedAt + QUIET_TIME

  nextStep = setTimeout(function endQuietTime() {
    showWait(turn, page)
  }, quietUntil - performance.now())
}

export function showPageIsLost(page: AskedPage) {
  if (currentTurn == null) {
    return
  }

  cancelNextStep()
  showWait(currentTurn, page)
  changeMoment(currentTurn, 'lost')
}

export function bringInNewPage(page: AskedPage) {
  if (currentTurn == null || currentTurn.moment == 'arriving') {
    return
  }

  cancelNextStep()

  const turn = currentTurn
  const arrivedAt = performance.now()
  const comesAt = planArrival({ askedAt: turn.askedAt, arrivedAt })

  function turnThePage() {
    nextFrame = requestAnimationFrame(function afterNewPageIsDrawn() {
      showNewPage(turn, page)
    })
  }

  if (comesAt == arrivedAt) {
    turnThePage()

    return
  }

  nextStep = setTimeout(turnThePage, comesAt - arrivedAt)
}

function changeMoment(turn: PageTurn, moment: Moment) {
  turn.moment = moment
  document.getElementById(PAGE_TURN_ID)?.setAttribute('data-moment', moment)
}

function showWait(turn: PageTurn, page: AskedPage) {
  if (turn.moment == 'quiet') {
    comeApart(turn, page)
  }

  changeMoment(turn, 'waiting')
  nameWaitedPage(turn.picture, page.title)
}

// The devices stay where they are. What stood on them is now only its parts.
function comeApart(turn: PageTurn, page: AskedPage) {
  const { picture, partsPlace } = turn
  const buildingGroups = readBuildingGroups(turn, page)
  const screens = listShownScreens(picture)
  const words = [...picture.querySelectorAll<HTMLElement>(WORDS_OF_COMPONENT)]
  let partsThatStay = words.flatMap(function readWords(element) {
    return readParts(element, picture.getBoundingClientRect())
  })
  let shownBefore = [...screens, ...words]

  // A page without a component comes apart as a whole.
  if (screens.length == 0) {
    partsThatStay = readPartsAround(picture, buildingGroups.flat())
    shownBefore = listPieces(picture)
  }

  turn.partsPlace = drawParts({
    groups: buildingGroups.map(standStill),
    layer: picture.parentElement,
    shownBefore: partsPlace,
  })
  partsPlace?.remove()

  for (const element of shownBefore) {
    fadeOut(element)
  }

  // They leave together with the picture.
  drawParts({
    groups: [standStill(partsThatStay)],
    layer: picture,
    shownBefore: null,
  })
}

function listPieces(picture: HTMLElement) {
  return [...picture.children].filter(function isElement(piece) {
    return piece instanceof HTMLElement
  })
}

function nameWaitedPage(picture: HTMLElement, title: string | undefined) {
  const oldTitle = picture.querySelector('#stage-title')

  if (oldTitle != null && title != null) {
    oldTitle.textContent = title
  }
}

function showNewPage(turn: PageTurn, page: AskedPage) {
  const livePage = findLivePage()
  const oldGroups = readBuildingGroups(turn, page)
  let newScreens: HTMLElement[] = []

  if (livePage != null) {
    newScreens = listShownScreens(livePage)
  }

  changeMoment(turn, 'arriving')

  const canBuild = oldGroups.length > 0 && newScreens.length > 0

  if (livePage == null || canBuild == false || prefersReducedMotion()) {
    leave(turn.picture)
    leave(turn.partsPlace)
    currentTurn = null

    return
  }

  const movingGroups = newScreens.map(function buildScreen(screen, order) {
    return matchParts(pickOldScreen(oldGroups, order), readScreen(screen))
  })
  const partsPlace = drawParts({
    groups: movingGroups,
    layer: turn.picture.parentElement,
    shownBefore: turn.partsPlace,
  })

  turn.partsPlace?.remove()
  turn.partsPlace = partsPlace
  // The parts have read their places by now, before the phones move.
  glideDevices(turn.picture, livePage)
  leave(turn.picture)
  takeOver(newScreens, partsPlace).addEventListener(
    'finish',
    function endTurn() {
      partsPlace.remove()

      if (currentTurn == turn) {
        currentTurn = null
      }
    },
  )
}

// The component appears where its parts stand now.
function takeOver(newScreens: HTMLElement[], partsPlace: HTMLElement) {
  const timing = { delay: COMPONENT_COMES_AT, duration: COMPONENT_APPEARS }

  for (const screen of newScreens) {
    screen.animate(
      { opacity: [0, 1] },
      { ...timing, easing: 'ease-out', fill: 'backwards' },
    )
  }

  return partsPlace.animate(
    { opacity: [1, 0] },
    { ...timing, easing: 'ease-in', fill: 'forwards' },
  )
}

// What the next component is built from: the last component or, on a page
// without one, the card that was pressed.
function readBuildingGroups(turn: PageTurn, page: AskedPage): Part[][] {
  const { picture, partsPlace } = turn

  if (partsPlace != null) {
    return readDrawnParts(partsPlace)
  }

  const screens = listShownScreens(picture)

  if (screens.length > 0) {
    return screens.map(readScreen)
  }

  const links = picture.querySelectorAll<HTMLElement>(
    `a[href="${CSS.escape(page.pathname)}"]`,
  )
  const cards = [...links].map(readScreen).filter(hasFrame)

  return cards.slice(0, 1)
}

// A link that is only words has no component in it.
function hasFrame(parts: Part[]) {
  return parts.some(function isFrame({ kind }) {
    return kind == 'frame'
  })
}

function readScreen(screen: HTMLElement) {
  const parts = readParts(screen, screen.getBoundingClientRect())

  return keepLargestParts(parts, MOST_PARTS_ON_SCREEN)
}

function readPartsAround(picture: HTMLElement, buildingParts: Part[]) {
  const allParts = readParts(picture, picture.getBoundingClientRect())
  const partsAround = allParts.filter(function isElsewhere({ x, y }) {
    return buildingParts.every(function isOther(part) {
      return part.x != x || part.y != y
    })
  })

  return keepLargestParts(partsAround, MOST_PARTS_OF_PAGE)
}

function leave(shown: HTMLElement | null) {
  if (shown == null) {
    return
  }

  fadeOut(shown).addEventListener('finish', function remove() {
    shown.remove()
  })
}

function fadeOut(shown: HTMLElement) {
  const { opacity } = getComputedStyle(shown)

  return shown.animate(
    { opacity: [opacity, '0'] },
    { duration: FADE_TIME, easing: 'ease', fill: 'forwards' },
  )
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
