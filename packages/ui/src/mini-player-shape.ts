export interface StageSize {
  width: number
  height: number
}

export interface Place {
  start: number
  top: number
  side: number
}

export interface WordPlace {
  start: number
  top: number
  width: number
  scale: number
}

// The bar is measured from the sides and the bottom of the screen, so it stands
// right before anything is measured.
export interface ShapePlace {
  side: number
  bottom: number
  height: number
}

interface ShapeOptions {
  stage: StageSize
  tabBarHeight: number
  topInset: number
  bottomInset: number
  // How tall the app's own controls are.
  controlsHeight: number
  hasPanel: boolean
  padding: number
}

export interface PlayerShape {
  bar: ShapePlace
  open: ShapePlace
  // How far the upper edge travels, so it stays under the finger.
  travel: number
  coverOnBar: Place
  coverOpen: Place
  coverBesidePanel: Place
  wordsOnBar: WordPlace
  wordsOpen: WordPlace
  wordsBesidePanel: WordPlace
  panelTop: number
  panelBottom: number
  controlsBottom: number
  fillsScreen: boolean
}

interface PlayerRelease {
  // 0 on the bar, 1 grown.
  growth: number
  // In pixels for each millisecond, upward.
  upwardSpeed: number
  wasOpen: boolean
}

export function describeShape({
  stage,
  tabBarHeight,
  topInset,
  bottomInset,
  controlsHeight,
  hasPanel,
  padding,
}: ShapeOptions): PlayerShape {
  const bar = {
    side: pickSide(stage.width, BAR_WIDTH, BAR_MARGIN),
    bottom: tabBarHeight + BAR_MARGIN,
    height: BAR_HEIGHT,
  }
  const open = pickOpenPlace(stage, bar)
  const openWidth = stage.width - open.side * 2
  const barWidth = stage.width - bar.side * 2
  const isOverBottom = open.bottom == 0

  let controlsBottom = padding

  if (isOverBottom) {
    controlsBottom += bottomInset
  }

  let footerHeight = 0

  if (hasPanel) {
    footerHeight = PANEL_BUTTON_HEIGHT + PART_GAP
  }

  const roomTop = topInset + HANDLE_HEIGHT
  const wordsTop =
    open.height -
    controlsBottom -
    footerHeight -
    controlsHeight -
    PART_GAP -
    OPEN_WORDS_HEIGHT
  const coverRoom = wordsTop - PART_GAP - roomTop
  const coverSide = Math.max(
    Math.min(openWidth - padding * 2, coverRoom),
    BAR_COVER_SIDE,
  )

  const wordsStart = COVER_MARGIN + BAR_COVER_SIDE + 12
  const besideStart = padding + BESIDE_COVER_SIDE + 14

  return {
    bar,
    open,
    travel: open.height + open.bottom - bar.height - bar.bottom,
    coverOnBar: {
      start: COVER_MARGIN,
      top: COVER_MARGIN,
      side: BAR_COVER_SIDE,
    },
    coverOpen: {
      start: (openWidth - coverSide) / 2,
      top: roomTop + Math.max(coverRoom - coverSide, 0) / 2,
      side: coverSide,
    },
    coverBesidePanel: {
      start: padding,
      top: roomTop,
      side: BESIDE_COVER_SIDE,
    },
    wordsOnBar: {
      start: wordsStart,
      top: (BAR_HEIGHT - WORDS_HEIGHT) / 2,
      width: barWidth - wordsStart - BAR_BUTTONS_WIDTH,
      scale: 1,
    },
    wordsOpen: {
      start: padding,
      top: wordsTop,
      width: (openWidth - padding * 2) / OPEN_WORDS_SCALE,
      scale: OPEN_WORDS_SCALE,
    },
    wordsBesidePanel: {
      start: besideStart,
      top: roomTop + (BESIDE_COVER_SIDE - WORDS_HEIGHT * 1.1) / 2,
      width: (openWidth - besideStart - padding) / 1.1,
      scale: 1.1,
    },
    panelTop: roomTop + BESIDE_COVER_SIDE + PART_GAP / 2,
    panelBottom: controlsBottom + footerHeight + controlsHeight + PART_GAP / 2,
    controlsBottom,
    fillsScreen: open.side == 0,
  }
}

function pickSide(room: number, mostWidth: number, margin: number): number {
  return Math.max((room - mostWidth) / 2, margin)
}

// On a phone the bar becomes the whole screen. On a wide window it becomes a
// player of a phone's width, standing where the bar stood.
function pickOpenPlace(stage: StageSize, bar: ShapePlace): ShapePlace {
  if (stage.width < OPEN_WIDTH + WIDE_MARGIN * 2) {
    return { side: 0, bottom: 0, height: stage.height }
  }

  const room = stage.height - bar.bottom - WIDE_MARGIN

  return {
    side: pickSide(stage.width, OPEN_WIDTH, WIDE_MARGIN),
    bottom: bar.bottom,
    height: Math.min(room, MOST_WIDE_HEIGHT),
  }
}

interface GrowthMove {
  startGrowth: number
  movedUp: number
  travel: number
}

export function readGrowth({
  startGrowth,
  movedUp,
  travel,
}: GrowthMove): number {
  if (travel <= 0) {
    return startGrowth
  }

  return Math.min(Math.max(startGrowth + movedUp / travel, 0), 1)
}

// A flick decides from anywhere. Without one, a quarter of the way is enough to
// show what the person wants.
export function shouldBeOpen({
  growth,
  upwardSpeed,
  wasOpen,
}: PlayerRelease): boolean {
  if (Math.abs(upwardSpeed) > FLICK_SPEED) {
    return upwardSpeed > 0
  }

  if (wasOpen) {
    return growth > 1 - ENOUGH_SHARE
  }

  return growth > ENOUGH_SHARE
}

export const BAR_HEIGHT = 64
export const BAR_MARGIN = 8
export const BAR_WIDTH = 480
export const BAR_BUTTONS_WIDTH = 100
export const WORDS_HEIGHT = 40
export const HANDLE_HEIGHT = 44
export const PANEL_BUTTON_HEIGHT = 44
export const PART_GAP = 20

const COVER_MARGIN = 8
const BAR_COVER_SIDE = 48
const BESIDE_COVER_SIDE = 56
const OPEN_WORDS_SCALE = 1.35
const OPEN_WORDS_HEIGHT = WORDS_HEIGHT * OPEN_WORDS_SCALE

const OPEN_WIDTH = 440
const WIDE_MARGIN = 24
const MOST_WIDE_HEIGHT = 760

const FLICK_SPEED = 0.5
const ENOUGH_SHARE = 0.25
