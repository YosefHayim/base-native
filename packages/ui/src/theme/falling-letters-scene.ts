import {
  ALL_PARTS_ARE_HOME_AT,
  dropPart,
  type FallingPart,
  findLift,
  findRisingEdge,
  findSecondOfEdge,
  liftPart,
  planFall,
} from './falling-parts'
import { loosePartPainter } from './page-tiles'
import { makePlayable } from './playable-scene'
import { readShare, scatter } from './scene-motion'
import { drawStoryButton } from './story-button'
import {
  type LoosePart,
  PAGES_ARE_OPEN_AT,
  type PageName,
  type PageTile,
  type PlacedSceneMoment,
  type SceneArt,
  type ScenePicture,
  type SceneScreen,
  type TileMove,
} from './theme-scene/theme-scene'
import { STAYS_IN_PLACE, showTiles } from './tile-moves'

// The painted page and the real one trade places softly.
const TRADE_SECONDS = 0.07
const SCENE_SECONDS = ALL_PARTS_ARE_HOME_AT + TRADE_SECONDS * 2

// Every letter and every card falls down and lands on a pile. The new theme rises
// from below, and lifts each of them back into its place.
export const fallingLettersScene = makePlayable({
  name: 'falling-letters',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  isSameFromBothSides: true,
  draw: drawFallingLetters,
  pagePainter: loosePartPainter,
})

function drawFallingLetters(moment: PlacedSceneMoment): ScenePicture {
  const { action } = moment
  let seconds = 0

  if (action.kind == 'pressed') {
    seconds = action.time * SCENE_SECONDS
  }

  const button = drawButton(seconds, moment)

  if (seconds < PAGES_ARE_OPEN_AT) {
    return { pieces: [{ page: 'old' }], art: button }
  }

  if (action.kind == 'pressed' && action.time == 1) {
    return { pieces: [{ page: 'new' }], tiles: [], art: button }
  }

  const page = showTiles(drawPage(seconds, moment), moment)
  let pageBelow: PageName = 'old'

  if (seconds > ALL_PARTS_ARE_HOME_AT) {
    pageBelow = 'new'
  }

  return {
    pieces: [{ page: pageBelow }],
    tiles: page.tiles,
    tileStrength: readStrength(seconds),
    art: [...page.art, ...button],
  }
}

function readStrength(seconds: number): number {
  const comes = readShare(
    seconds,
    PAGES_ARE_OPEN_AT,
    PAGES_ARE_OPEN_AT + TRADE_SECONDS,
  )
  const goes = readShare(seconds, ALL_PARTS_ARE_HOME_AT, SCENE_SECONDS)

  return comes - goes
}

function drawButton(seconds: number, moment: PlacedSceneMoment): SceneArt[] {
  const changesAt = findSecondOfEdge(moment.button.y, moment)

  return drawStoryButton(
    { seconds, changesAt, homeAt: changesAt, end: SCENE_SECONDS },
    moment,
  )
}

function drawPage(seconds: number, moment: PlacedSceneMoment): PageTile[] {
  const { width, height } = moment
  const { looseParts = findInventedParts(moment) } = moment
  const edge = findRisingEdge(seconds, moment)

  const oldParts = findPlan(looseParts.old, moment)
    .filter(function isAboveEdge(falling) {
      return seconds < findLift(falling, moment).startsAt
    })
    .map(function drop(falling) {
      return drawPart('old', falling, dropPart(falling, seconds))
    })

  const newParts = findPlan(looseParts.new, moment)
    .filter(function isReachedByEdge(falling) {
      return seconds >= findLift(falling, moment).startsAt
    })
    .map(function lift(falling) {
      return drawPart('new', falling, liftPart(falling, seconds, moment))
    })

  return [
    drawGround('old', { left: 0, top: 0, width, height: edge }),
    drawGround('new', { left: 0, top: edge, width, height: height - edge }),
    ...oldParts,
    ...newParts,
  ]
}

function drawGround(page: PageName, box: PageTile['box']): PageTile {
  return { page, box, move: STAYS_IN_PLACE, look: 'paper', shade: 0 }
}

function drawPart(
  page: PageName,
  { part }: FallingPart,
  move: TileMove,
): PageTile {
  return { page, box: part.box, move, look: part.card ?? 'print', shade: 0 }
}

// The pile is the same in every picture, so it's worked out only once.
const plans = new WeakMap<
  readonly LoosePart[],
  { screen: SceneScreen; fall: FallingPart[] }
>()

function findPlan(
  parts: readonly LoosePart[],
  screen: SceneScreen,
): FallingPart[] {
  const plan = plans.get(parts)

  if (
    plan?.screen.width == screen.width &&
    plan.screen.height == screen.height &&
    plan.screen.button.x == screen.button.x &&
    plan.screen.button.y == screen.button.y
  ) {
    return plan.fall
  }

  const fall = planFall(parts, screen)

  plans.set(parts, { screen, fall })

  return fall
}

const inventedParts = new Map<string, LoosePart[]>()

// Phones and small previews can't read their page. There short lines fall, about
// as many as a page has words.
function findInventedParts(screen: SceneScreen) {
  const size = `${screen.width} x ${screen.height}`
  let parts = inventedParts.get(size)

  if (parts == null) {
    parts = inventParts(screen)
    inventedParts.set(size, parts)
  }

  return { old: parts, new: parts }
}

function inventParts({ width, height }: SceneScreen): LoosePart[] {
  const parts: LoosePart[] = []

  for (const row of Array(Math.floor(height / LINE_HEIGHT)).keys()) {
    const isEmptyLine = scatter(row, 20) < 0.3
    const lineEnd = width * (0.55 + 0.35 * scatter(row, 21))
    let left = MARGIN

    while (left < lineEnd && isEmptyLine == false) {
      const wordWidth = 12 + 34 * scatter(left, row)

      parts.push({
        box: { left, top: row * LINE_HEIGHT + 9, width: wordWidth, height: 7 },
        card: PLAIN_WORD,
      })
      left += wordWidth + 8
    }
  }

  return parts
}

const LINE_HEIGHT = 25
const MARGIN = 20

const PLAIN_WORD = {
  fill: 'gray',
  border: 'gray',
  borderWidth: 0,
  corner: 3,
  opacity: 1,
}
