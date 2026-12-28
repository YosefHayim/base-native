import { describe, expect, test } from 'vitest'

import { readContrast } from './brand-colors'
import {
  createDesign,
  type Design,
  type DesignChoices,
  drawFocusRing,
} from './design'

// What the web accessibility rules (WCAG AA) ask of a line that shows a control:
// https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast
const VISIBLE_LINE_CONTRAST = 3
const READABLE_TEXT_CONTRAST = 4.5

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

  test('words on a red button can be read', function readsTheRedButton() {
    const contrast = readContrast(
      design.destructiveForeground,
      design.destructive,
    )

    expect(contrast).toBeGreaterThanOrEqual(READABLE_TEXT_CONTRAST)
  })
})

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
