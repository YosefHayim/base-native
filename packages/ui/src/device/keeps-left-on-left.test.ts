import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { expect, test } from 'vitest'

const SOURCE_FOLDER = fileURLToPath(new URL('..', import.meta.url))
const SHEET_START = 'StyleSheet.create('

test('no style sheet holds a direction, because a browser refuses it', function refusedByTheBrowser() {
  const filesWithDirection = listCodeFiles().filter(
    function holdsDirection(file) {
      const code = readFileSync(join(SOURCE_FOLDER, file), 'utf8')

      return listStyleSheets(code).some(function namesDirection(styleSheet) {
        return styleSheet.split('\n').some(writesDirectionForEveryPlatform)
      })
    },
  )

  expect(filesWithDirection).toEqual([])
})

function listCodeFiles() {
  const paths = readdirSync(SOURCE_FOLDER, {
    recursive: true,
    encoding: 'utf8',
  })

  return paths.filter(function isCode(path) {
    const isScript = path.endsWith('.ts') || path.endsWith('.tsx')

    return isScript && path.includes('.test.') == false
  })
}

// Each part after the start of a sheet, up to the bracket that closes it.
function listStyleSheets(code: string) {
  const afterEachStart = code.split(SHEET_START).slice(1)

  return afterEachStart.map(function cutAtClosingBracket(rest) {
    let openBrackets = 1
    let styleSheet = ''

    for (const letter of rest) {
      if (letter == '(') {
        openBrackets += 1
      }

      if (letter == ')') {
        openBrackets -= 1
      }

      if (openBrackets == 0) {
        break
      }

      styleSheet += letter
    }

    return styleSheet
  })
}

// "default: { direction: 'ltr' }" in Platform.select never reaches a browser.
function writesDirectionForEveryPlatform(line: string) {
  return line.trim().startsWith('direction:')
}
