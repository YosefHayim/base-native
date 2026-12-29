import { describe, expect, test } from 'vitest'
import { readContrast } from '../design/brand-colors'
import { createDesign } from '../design/design'
import { describeLooks as describeFeaturedIcon } from '../icons/featured-icon'
import { describeLooks as describeBadgeLink } from '../words-and-labels/badge-link'

const READABLE_TEXT_CONTRAST = 4.5
const VISIBLE_SIGN_CONTRAST = 3

const brands = ['#000000', '#2563eb', '#dc2626', '#16a34a', '#fde047']

const designs = brands.flatMap(function drawInBothModes(brand) {
  const { light, dark } = createDesign({ brand })

  return [
    { look: `${brand} in light`, design: light },
    { look: `${brand} in dark`, design: dark },
  ]
})

describe.each(designs)(
  'with the brand $look',
  function describeDesign({ design }) {
    test('the filled words of a badge link can be read', function readsTheKind() {
      const { kind, kindWords } = describeBadgeLink(design)
      const contrast = readContrast(kindWords.color, kind.backgroundColor)

      expect(contrast).toBeGreaterThanOrEqual(READABLE_TEXT_CONTRAST)
    })

    test('an icon in the color of the page can be seen on a dark plate', function showsTheIcon() {
      const { dark } = describeFeaturedIcon(design)
      const contrast = readContrast(design.background, dark.backgroundColor)

      expect(contrast).toBeGreaterThanOrEqual(VISIBLE_SIGN_CONTRAST)
    })
  },
)
