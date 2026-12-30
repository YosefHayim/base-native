import { expect, test } from 'vitest'

import { kitFiles } from './kit-files.ts'

// These have no dark cover, so nothing is seen to stop at the bars. They stand
// beside a button, and are measured from below the status bar.
const MENUS_WITHOUT_COVER = [
  'floating-panel.tsx',
  'hint-parts.tsx',
  'morph-button-window.tsx',
]

function stopsAtTheBars(source: string) {
  const [, ...partsAfterModal] = source.split('<Modal')

  return partsAfterModal.some(function missesASetting(part) {
    const [settings = ''] = part.split('>\n')

    return (
      settings.includes('navigationBarTranslucent') == false ||
      settings.includes('statusBarTranslucent') == false
    )
  })
}

test('every dark cover reaches under both bars of an Android phone', function coversTheScreen() {
  const filesThatStopAtTheBars = kitFiles
    .filter(function stops({ source }) {
      return stopsAtTheBars(source)
    })
    .map(function readFileName({ fileName }) {
      return fileName
    })

  expect(filesThatStopAtTheBars).toEqual(MENUS_WITHOUT_COVER)
})
