import { expect, test, vi } from 'vitest'

import { createDesign } from './design'

const { prepareStyles, prepareDesign } =
  await vi.importActual('./design-provider')

test("a page that is built ahead of time has the app's own corners and sizes", function preparesTheAppDesign() {
  const appDesign = createDesign({ brand: '#7c2d42', corners: 'round' })
  const designsWithStyles = []

  prepareStyles(function createStyles(design) {
    designsWithStyles.push(design)

    return {}
  })

  prepareDesign(appDesign)

  expect(designsWithStyles).toContain(appDesign.page)
  expect(designsWithStyles).toContain(appDesign.light)
  expect(designsWithStyles).toContain(appDesign.dark)
})
