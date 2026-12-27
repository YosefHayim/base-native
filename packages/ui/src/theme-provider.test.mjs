import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test, vi } from 'vitest'

import { createTheme } from './theme'

const { prepareLooks, prepareTheme } = await vi.importActual('./theme-provider')

const folder = fileURLToPath(new URL('.', import.meta.url))

const controlFiles = readdirSync(folder).filter(function isControl(fileName) {
  return fileName.endsWith('.tsx') && fileName.includes('.test.') == false
})

function listSheetNames(source) {
  const calls = source.split('useLooks(').slice(1)

  return calls.map(function readSheetName(call) {
    const [sheetName = ''] = call.split(')')

    return sheetName
  })
}

test('a page that is built ahead of time has the styles of every control', function handsStylesOver() {
  const controlsWithoutStyles = controlFiles.filter(
    function isMissingStyles(fileName) {
      const source = readFileSync(`${folder}${fileName}`, 'utf8')
      const sheetNames = listSheetNames(source).filter(
        // The looks of all open panels are handed over once, in their own file.
        function isOwnSheet(sheetName) {
          return sheetName != 'describePanelLooks'
        },
      )

      return sheetNames.some(function isLeftOut(sheetName) {
        return source.includes(`prepareLooks(${sheetName})`) == false
      })
    },
  )

  const panelSource = readFileSync(`${folder}panel-looks.ts`, 'utf8')

  expect(controlsWithoutStyles).toEqual([])
  expect(panelSource).toContain('prepareLooks(describePanelLooks)')
})

test("a page that is built ahead of time has the app's own corners and sizes", function preparesTheAppTheme() {
  const appTheme = createTheme({ brand: '#7c2d42', corners: 'round' })
  const themesWithStyles = []

  prepareLooks(function describeLooks(theme) {
    themesWithStyles.push(theme)

    return {}
  })

  prepareTheme(appTheme)

  expect(themesWithStyles).toContain(appTheme.page)
  expect(themesWithStyles).toContain(appTheme.light)
  expect(themesWithStyles).toContain(appTheme.dark)
})
