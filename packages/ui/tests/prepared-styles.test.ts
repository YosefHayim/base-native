import { expect, test } from 'vitest'

import { type KitFile, kitFiles } from './kit-files.ts'

const PANEL_LOOKS = 'describePanelLooks'

function listSheetNames(source: string) {
  const calls = source.split('useStyles(').slice(1)

  return calls.map(function readSheetName(call) {
    const [sheetName = ''] = call.split(')')

    return sheetName
  })
}

function leavesOutAStyle({ source }: KitFile) {
  // The looks of all open panels are handed over once, in their own file.
  const sheetNames = listSheetNames(source).filter(
    function isOwnSheet(sheetName) {
      return sheetName != PANEL_LOOKS
    },
  )

  return sheetNames.some(function isLeftOut(sheetName) {
    return source.includes(`prepareStyles(${sheetName})`) == false
  })
}

test('a page that is built ahead of time has the styles of every control', function handsStylesOver() {
  const controlsWithoutStyles = kitFiles
    .filter(function isControl({ fileName }) {
      return fileName.endsWith('.tsx')
    })
    .filter(leavesOutAStyle)
    .map(function readFileName({ fileName }) {
      return fileName
    })
  const panelLooks = kitFiles.find(function holdsPanelLooks({ fileName }) {
    return fileName == 'panel-looks.ts'
  })

  expect(controlsWithoutStyles).toEqual([])
  expect(panelLooks?.source).toContain(`prepareStyles(${PANEL_LOOKS})`)
})
