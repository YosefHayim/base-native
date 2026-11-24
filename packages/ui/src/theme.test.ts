import { describe, expect, test } from 'vitest'

import { createThemeStyleSheet } from './theme'

function writesLightAndDarkColors() {
  const sheet = createThemeStyleSheet()

  expect(sheet).toContain(':root{')
  expect(sheet).toContain('--bn-background:#ffffff')
  expect(sheet).toContain(':root[data-theme=dark]{')
  expect(sheet).toContain('--bn-background:#09090b')
  expect(sheet).toContain('--bn-foreground:#fafafa')
}

describe('createThemeStyleSheet', function describeCreateThemeStyleSheet() {
  test('writes light and dark colors', writesLightAndDarkColors)
})
