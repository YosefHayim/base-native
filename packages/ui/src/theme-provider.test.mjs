import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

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
      const sheetNames = listSheetNames(source)

      return sheetNames.some(function isLeftOut(sheetName) {
        return source.includes(`prepareLooks(${sheetName})`) == false
      })
    },
  )

  expect(controlsWithoutStyles).toEqual([])
})
