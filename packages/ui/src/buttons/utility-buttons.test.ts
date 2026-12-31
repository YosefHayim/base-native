import { expect, test } from 'vitest'

import { readContrast } from '../design/brand-colors'
import { createDesign } from '../design/design/design'
import {
  pickTouchedUtilityColors,
  pickUtilityButtonColors,
  pickUtilityCloseColors,
} from './utility-buttons'

const VISIBLE_LINE_CONTRAST = 3
const READABLE_CONTRAST = 4.5
const designs = createDesign({})

test.each(['light', 'dark'] as const)(
  'in %s a tool is gray and can be read, and a touched one is in ink with a line',
  function turnsToInk(mode) {
    const design = designs[mode]
    const resting = pickUtilityButtonColors('secondary', design)
    const touched = pickTouchedUtilityColors(design)

    expect(readContrast(resting.ink, resting.plate)).toBeGreaterThan(
      READABLE_CONTRAST,
    )
    expect(touched.ink).toBe(design.foreground)
    expect(touched.border).toBe(design.foreground)
    expect(resting.ink).not.toBe(touched.ink)
  },
)

test.each(['light', 'dark'] as const)(
  'a %s close button can be found on a white and on a black picture',
  function staysVisible(tone) {
    const { border } = pickUtilityCloseColors(tone)

    expect(readContrast(border, '#ffffff')).toBeGreaterThan(
      VISIBLE_LINE_CONTRAST,
    )
    expect(readContrast(border, '#000000')).toBeGreaterThan(
      VISIBLE_LINE_CONTRAST,
    )
  },
)
