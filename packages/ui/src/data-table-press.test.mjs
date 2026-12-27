import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))

function hasScrollerThatTakesPresses(source) {
  const [, ...scrollers] = source.split('ScrollView\n')
  const [, ...scrollersOnOneLine] = source.split('<ScrollView ')

  return [...scrollers, ...scrollersOnOneLine].some(
    function takesFirstPress(scroller) {
      const [settings] = scroller.split('>\n')

      return (
        settings.includes('style=') &&
        settings.includes('keyboardShouldPersistTaps="handled"') == false
      )
    },
  )
}

// While the keyboard is open, a phone gives the first press to every scroller
// around a button. The scroller then only closes the keyboard.
test('a button in the table works with the first press while somebody types', function keepsFirstPress() {
  const filesThatNeedTwoPresses = readdirSync(kitFolder)
    .filter(function isPartOfTheTable(fileName) {
      return fileName.startsWith('data-table') && fileName.endsWith('.tsx')
    })
    .filter(function needsTwoPresses(fileName) {
      return hasScrollerThatTakesPresses(
        readFileSync(`${kitFolder}${fileName}`, 'utf8'),
      )
    })

  expect(filesThatNeedTwoPresses).toEqual([])
})
