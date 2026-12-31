import { describe, expect, test } from 'vitest'
import { pickUtilityCloseColors } from '../../buttons/utility-buttons'
import { readContrast } from '../brand-colors'
import {
  type ColorToken,
  createDesign,
  type Design,
  type DesignChoices,
  drawFocusRing,
} from './design'

// What the web accessibility rules (WCAG AA) ask of a line that shows a control:
// https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast
const VISIBLE_LINE_CONTRAST = 3
const READABLE_TEXT_CONTRAST = 4.5

// Every color of words with the color they are written on.
const WORDS_AND_THEIR_PLATES: { words: ColorToken; plate: ColorToken }[] = [
  { words: 'foreground', plate: 'background' },
  { words: 'foreground', plate: 'card' },
  { words: 'foreground', plate: 'sidebar' },
  { words: 'foreground', plate: 'secondary' },
  { words: 'foreground', plate: 'accent' },
  { words: 'mutedForeground', plate: 'background' },
  { words: 'mutedForeground', plate: 'card' },
  { words: 'mutedForeground', plate: 'sidebar' },
  { words: 'mutedForeground', plate: 'secondary' },
  { words: 'mutedForeground', plate: 'accent' },
  { words: 'primaryForeground', plate: 'primary' },
  { words: 'primarySoftForeground', plate: 'primary' },
  { words: 'primaryInk', plate: 'background' },
  { words: 'primaryInk', plate: 'card' },
  { words: 'primaryInk', plate: 'sidebar' },
  { words: 'secondaryForeground', plate: 'secondary' },
  { words: 'secondaryForeground', plate: 'secondaryPressed' },
  { words: 'destructiveForeground', plate: 'destructivePressed' },
  { words: 'codePlain', plate: 'background' },
  { words: 'codeKeyword', plate: 'background' },
  { words: 'codeString', plate: 'background' },
  { words: 'codeComponent', plate: 'background' },
  { words: 'codeName', plate: 'background' },
  { words: 'qrInk', plate: 'qrPlate' },
]

const designs: { name: string; choices: DesignChoices }[] = [
  { name: 'the default design', choices: {} },
  { name: 'a black brand', choices: { brand: '#000000' } },
  { name: 'a navy brand', choices: { brand: '#1e3a8a' } },
  { name: 'a blue brand', choices: { brand: '#2563eb' } },
  { name: 'a red brand', choices: { brand: '#dc2626' } },
  { name: 'a middle grey brand', choices: { brand: '#808080' } },
  { name: 'a green brand', choices: { brand: '#16a34a' } },
  { name: 'a yellow brand', choices: { brand: '#fde047' } },
  { name: 'a white brand', choices: { brand: '#ffffff' } },
]

const looks = designs.flatMap(function drawInBothModes({ name, choices }) {
  const { light, dark } = createDesign(choices)

  return [
    { look: `${name} in light`, design: light },
    { look: `${name} in dark`, design: dark },
  ]
})

function listGrounds(design: Design) {
  return [design.background, design.card, design.sidebar]
}

describe.each(looks)('$look', function describeLook({ design }) {
  test('a field and the line of a marked row can be seen, also on a quiet plate', function showsAField() {
    for (const ground of [
      ...listGrounds(design),
      design.secondary,
      design.accent,
    ]) {
      const contrast = readContrast(design.input, ground)

      expect(contrast).toBeGreaterThanOrEqual(VISIBLE_LINE_CONTRAST)
    }
  })

  test('an empty checkbox and a switch that is off can also be seen on a quiet plate', function showsEmptyControls() {
    for (const ground of [...listGrounds(design), design.secondary]) {
      const contrast = readContrast(design.emptyControl, ground)

      expect(contrast).toBeGreaterThanOrEqual(VISIBLE_LINE_CONTRAST)
    }
  })

  test('a checked box, a chosen radio and a switch that is on can be seen', function showsChosenControls() {
    for (const ground of listGrounds(design)) {
      const contrast = readContrast(design.chosenControl, ground)

      expect(contrast).toBeGreaterThanOrEqual(VISIBLE_LINE_CONTRAST)
    }
  })

  test('the focus ring can be seen, also around a row that is marked', function showsTheFocus() {
    for (const ground of [...listGrounds(design), design.accent]) {
      const contrast = readContrast(design.focusRing, ground)

      expect(contrast).toBeGreaterThanOrEqual(VISIBLE_LINE_CONTRAST)
    }
  })

  test('a thin edge keeps the focus ring visible on the brand color and on red', function showsTheFocusOnColor() {
    const ring = drawFocusRing(design)

    expect(ring).toContain(`1px ${design.focusRing}`)
    expect(ring).toContain(`2px ${design.background}`)
  })

  test('red words can be read, also in a marked row', function readsRedWords() {
    for (const ground of [...listGrounds(design), design.accent]) {
      const contrast = readContrast(design.destructiveInk, ground)

      expect(contrast).toBeGreaterThanOrEqual(READABLE_TEXT_CONTRAST)
    }
  })

  test('words can be read on their background', function readsEveryWord() {
    const hardToRead = WORDS_AND_THEIR_PLATES.filter(function isHardToRead({
      words,
      plate,
    }) {
      const contrast = readContrast(design[words], design[plate])

      return contrast < READABLE_TEXT_CONTRAST
    })

    expect(hardToRead).toEqual([])
  })

  test('words on a red button can be read', function readsTheRedButton() {
    const contrast = readContrast(
      design.destructiveForeground,
      design.destructive,
    )

    expect(contrast).toBeGreaterThanOrEqual(READABLE_TEXT_CONTRAST)
  })
})

describe.each(['light', 'dark'] as const)(
  'a %s close button',
  function describeCloseButton(tone) {
    test('has a mark that can be read', function readsTheMark() {
      const { ink, plate } = pickUtilityCloseColors(tone)
      const contrast = readContrast(ink, plate)

      expect(contrast).toBeGreaterThanOrEqual(READABLE_TEXT_CONTRAST)
    })
  },
)

describe('an app that set its own colors before', function ownColors() {
  test('keeps its main color, switch, focus and red words', function keepsOwnColors() {
    const { light } = createDesign({
      light: {
        primary: '#0f766e',
        switchTrack: '#123456',
        ring: '#654321',
        destructive: '#990000',
      },
    })

    expect(light.chosenControl).toBe('#0f766e')
    expect(light.emptyControl).toBe('#123456')
    expect(light.focusRing).toBe('#654321')
    expect(light.destructiveInk).toBe('#990000')
  })

  test('can set each newer color by itself', function setsNewerColors() {
    const { dark } = createDesign({
      dark: { switchTrack: '#123456', emptyControl: '#abcdef' },
    })

    expect(dark.emptyControl).toBe('#abcdef')
  })
})
