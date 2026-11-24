import { describe, expect, test } from 'vitest'

import { createThemeStyleSheet } from './theme'

function writesLightAndDarkColors() {
  const sheet = createThemeStyleSheet()

  expect(sheet).toContain(':root{')
  expect(sheet).toContain('--bn-background:#ffffff')
  expect(sheet).toContain(':root[data-theme=dark]{')
  expect(sheet).toContain('--bn-background:#09090b')
  expect(sheet).toContain('--bn-foreground:#fafafa')
  expect(sheet).toContain('--bn-codePlain:#000000')
  expect(sheet).toContain('--bn-codeKeyword:#AF00DB')
  expect(sheet).toContain('--bn-codePlain:#D4D4D4')
  expect(sheet).toContain('--bn-codeKeyword:#C586C0')
}

describe('createThemeStyleSheet', function describeCreateThemeStyleSheet() {
  test('writes light and dark colors', writesLightAndDarkColors)
})
