import { describe, expect, test } from 'vitest'

import {
  drawThemeSpread,
  type MovingSpread,
  type SpreadMoment,
  type SpreadPicture,
  type SpreadScreen,
  THEME_SPREADS,
} from './theme-spreads'

interface Place {
  x: number
  y: number
}

interface MeasuredCircle extends Place {
  radius: number
}

const SCREENS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 320, height: 320 },
]

const BUTTON_PLACES = [
  { across: 0.95, down: 0.04 },
  { across: 0.5, down: 0.5 },
  { across: 0, down: 1 },
]

const CURVE_STEPS = 48

// An even number, so that no place lies exactly on a button in the middle.
const CHECKED_PLACES_PER_SIDE = 14

const movingSpreads = THEME_SPREADS.filter(function isMoving(spread) {
  return spread != 'none'
})

function listScreens(): SpreadScreen[] {
  return SCREENS.flatMap(function placeButtons({ width, height }) {
    return BUTTON_PLACES.flatMap(function chooseSides({ across, down }) {
      const screen = {
        width,
        height,
        buttonX: width * across,
        buttonY: height * down,
      }

      return [
        { ...screen, isRightToLeft: false, isGettingDark: true },
        { ...screen, isRightToLeft: true, isGettingDark: false },
      ]
    })
  })
}

// Places from one edge of the screen to the other, just inside the edges.
function listPlaces({ width, height }: SpreadScreen): Place[] {
  const steps = [...Array(CHECKED_PLACES_PER_SIDE).keys()]

  return steps.flatMap(function goDown(row) {
    return steps.map(function goAcross(column) {
      const last = CHECKED_PLACES_PER_SIDE - 1

      return {
        x: 0.5 + ((width - 1) * column) / last,
        y: 0.5 + ((height - 1) * row) / last,
      }
    })
  })
}

// Reads the outlines back as many short straight lines.
function readOutlines(path: string): Place[][] {
  return path
    .split('Z')
    .filter(function isDrawn(outline) {
      return outline != ''
    })
    .map(function readOutline(outline) {
      const points: Place[] = []

      const parts = outline
        .slice(1)
        .replaceAll('L', '|L ')
        .replaceAll('C', '|C ')
        .split('|')

      for (const part of parts) {
        if (part.startsWith('C ')) {
          points.push(...readCurve(points.at(-1), readNumbers(part.slice(2))))
        } else {
          const [x = 0, y = 0] = readNumbers(part.replace('L ', ''))

          points.push({ x, y })
        }
      }

      return points
    })
}

function readNumbers(words: string): number[] {
  return words.split(' ').map(Number)
}

function readCurve(start: Place | undefined, numbers: number[]): Place[] {
  const startX = start?.x ?? 0
  const startY = start?.y ?? 0
  const [firstX = 0, firstY = 0, secondX = 0, secondY = 0, endX = 0, endY = 0] =
    numbers

  return [...Array(CURVE_STEPS).keys()].map(function placeOnCurve(step) {
    const passed = (step + 1) / CURVE_STEPS
    const left = 1 - passed

    const startWeight = left ** 3
    const firstWeight = 3 * left ** 2 * passed
    const secondWeight = 3 * left * passed ** 2
    const endWeight = passed ** 3

    return {
      x:
        startX * startWeight +
        firstX * firstWeight +
        secondX * secondWeight +
        endX * endWeight,
      y:
        startY * startWeight +
        firstY * firstWeight +
        secondY * secondWeight +
        endY * endWeight,
    }
  })
}

// Goes right from the place and counts the lines it crosses, up and down apart,
// the way a browser decides what is inside.
function isInside(place: Place, outlines: Place[][]): boolean {
  let winding = 0

  for (const outline of outlines) {
    for (const [index, start] of outline.entries()) {
      const end = outline[(index + 1) % outline.length] ?? start
      const isDownward = start.y <= place.y && end.y > place.y
      const isUpward = start.y > place.y && end.y <= place.y

      if (isDownward == false && isUpward == false) {
        continue
      }

      const along = (place.y - start.y) / (end.y - start.y)
      const crossingX = start.x + (end.x - start.x) * along

      if (crossingX > place.x) {
        winding += Number(isDownward) - Number(isUpward)
      }
    }
  }

  return winding != 0
}

function isInCircle(place: Place, { x, y, radius }: MeasuredCircle): boolean {
  return Math.hypot(place.x - x, place.y - y) <= radius
}

function countSolidPlaces(picture: SpreadPicture, places: Place[]): number {
  switch (picture.kind) {
    case 'veil':
      return places.length * picture.opacity

    case 'glow':
      return places.filter(function isFullyLit(place) {
        return isInCircle(place, { ...picture, radius: picture.clearRadius })
      }).length

    case 'outline': {
      const outlines = readOutlines(picture.path)

      return places.filter(function isShown(place) {
        return isInside(place, outlines)
      }).length
    }
  }
}

function readShownShare(spread: MovingSpread, moment: SpreadMoment): number {
  const places = listPlaces(moment)
  const picture = drawThemeSpread(spread, moment)

  return countSolidPlaces(picture, places) / places.length
}

function startsWithTheOldTheme(spread: MovingSpread) {
  for (const screen of listScreens()) {
    expect(readShownShare(spread, { ...screen, progress: 0 })).toBe(0)
  }
}

function startsWithoutAGlow() {
  for (const screen of listScreens()) {
    const picture = drawThemeSpread('soft-circle', { ...screen, progress: 0 })

    expect(picture).toMatchObject({ clearRadius: 0, edgeRadius: 0 })
  }
}

function endsWithTheNewTheme(spread: MovingSpread) {
  for (const screen of listScreens()) {
    expect(readShownShare(spread, { ...screen, progress: 1 })).toBe(1)
  }
}

function showsBothThemesHalfway(spread: MovingSpread) {
  for (const screen of listScreens()) {
    const shownShare = readShownShare(spread, { ...screen, progress: 0.5 })

    expect(shownShare).toBeGreaterThan(0)
    expect(shownShare).toBeLessThan(1)
  }
}

const quarterOfTheWay: SpreadMoment = {
  width: 1000,
  height: 600,
  buttonX: 900,
  buttonY: 40,
  isRightToLeft: false,
  isGettingDark: true,
  progress: 0.3,
}

function isShownAt(spread: MovingSpread, moment: SpreadMoment, place: Place) {
  return countSolidPlaces(drawThemeSpread(spread, moment), [place]) == 1
}

function followsTheReadingSide() {
  const leftEdge = { x: 5, y: 300 }
  const rightEdge = { x: 995, y: 300 }
  const rightToLeft = { ...quarterOfTheWay, isRightToLeft: true }

  expect(isShownAt('from-start', quarterOfTheWay, leftEdge)).toBe(true)
  expect(isShownAt('from-start', quarterOfTheWay, rightEdge)).toBe(false)
  expect(isShownAt('from-end', quarterOfTheWay, rightEdge)).toBe(true)
  expect(isShownAt('from-start', rightToLeft, rightEdge)).toBe(true)
  expect(isShownAt('from-end', rightToLeft, leftEdge)).toBe(true)
}

function beginsAtTheButton(spread: MovingSpread) {
  const start = { ...quarterOfTheWay, progress: 0.1 }

  expect(isShownAt(spread, start, { x: 900, y: 40 })).toBe(true)
  expect(isShownAt(spread, start, { x: 500, y: 300 })).toBe(false)
}

function lightRisesAndDarkFalls() {
  const low = { x: 500, y: 590 }
  const high = { x: 5, y: 5 }
  const gettingLight = { ...quarterOfTheWay, isGettingDark: false }

  expect(isShownAt('sun', gettingLight, low)).toBe(true)
  expect(isShownAt('sun', gettingLight, high)).toBe(false)
  expect(isShownAt('sun', quarterOfTheWay, low)).toBe(false)
  expect(isShownAt('sun', quarterOfTheWay, high)).toBe(true)
}

describe('how a new theme spreads', function describeSpreads() {
  test.each(movingSpreads)(
    '%s shows nothing of the new theme at the start',
    startsWithTheOldTheme,
  )
  test.each(movingSpreads)(
    '%s covers the whole screen at the end',
    endsWithTheNewTheme,
  )
  test.each(movingSpreads)(
    '%s shows both themes halfway',
    showsBothThemesHalfway,
  )
  test.each(['circle', 'soft-circle', 'rings', 'ink'] as const)(
    '%s begins at the button',
    beginsAtTheButton,
  )
  test('soft-circle starts without a glow', startsWithoutAGlow)
  test('start and end follow the reading direction', followsTheReadingSide)
  test(
    'light rises like the sun and dark follows it down',
    lightRisesAndDarkFalls,
  )
})
