import { vi } from 'vitest'

import type { Design } from '../src/design/design/design'

// These tests call a control as a plain function, where React has no context to
// read the design from. They all see the default design. Switching designs is
// tested in the browser, in the preview app.
vi.mock('../src/design/design-provider', async function useDefaultDesign() {
  const { design } = await import('../src/design/design/design')
  const { defaultLanguage } = await import('../src/design/language')

  return {
    useLanguage: function readDefaultLanguage() {
      return defaultLanguage
    },
    useVibration: function skipVibration() {
      return function stayStill() {}
    },
    useDesign: function readDefaultDesign() {
      return design
    },
    useStyles: function createDefaultStyles<Styles>(
      createStyles: (design: Design) => Styles,
    ) {
      return createStyles(design)
    },
    prepareStyles: function skipPreparing() {},
  }
})
