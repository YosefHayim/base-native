import { expect, test } from 'vitest'

import { kitFiles } from './kit-files.ts'

function hasScrollerThatTakesPresses(source: string) {
  const [, ...scrollers] = source.split('ScrollView\n')
  const [, ...scrollersOnOneLine] = source.split('<ScrollView ')

  return [...scrollers, ...scrollersOnOneLine].some(
    function takesFirstPress(scroller) {
      const [settings = ''] = scroller.split('>\n')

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
  const filesOfTheTable = kitFiles.filter(function isPartOfTheTable({
    fileName,
  }) {
    return fileName.startsWith('data-table') && fileName.endsWith('.tsx')
  })
  const filesThatNeedTwoPresses = filesOfTheTable
    .filter(function needsTwoPresses({ source }) {
      return hasScrollerThatTakesPresses(source)
    })
    .map(function readFileName({ fileName }) {
      return fileName
    })

  expect(filesOfTheTable.length).toBeGreaterThan(5)
  expect(filesThatNeedTwoPresses).toEqual([])
})
