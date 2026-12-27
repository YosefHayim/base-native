import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))

// These have no dark cover, so nothing is seen to stop at the bars. They stand
// beside a button, and are measured from below the status bar.
const MENUS_WITHOUT_COVER = [
  'context-menu.tsx',
  'dropdown-menu.tsx',
  'floating-panel.tsx',
  'hint.tsx',
  'native-select.tsx',
  'popover.tsx',
  'select.tsx',
  'split-button-menu.tsx',
]

function stopsAtTheBars(source) {
  const [, ...partsAfterModal] = source.split('<Modal')

  return partsAfterModal.some(function missesASetting(part) {
    const [settings] = part.split('>\n')

    return (
      settings.includes('navigationBarTranslucent') == false ||
      settings.includes('statusBarTranslucent') == false
    )
  })
}

test('every dark cover reaches under both bars of an Android phone', function coversTheScreen() {
  const filesThatStopAtTheBars = readdirSync(kitFolder)
    .filter(function isScreenFile(fileName) {
      return fileName.endsWith('.tsx')
    })
    .filter(function stops(fileName) {
      return stopsAtTheBars(readFileSync(`${kitFolder}${fileName}`, 'utf8'))
    })

  expect(filesThatStopAtTheBars).toEqual(MENUS_WITHOUT_COVER)
})
