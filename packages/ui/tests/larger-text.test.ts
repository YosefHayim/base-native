import { dirname } from 'node:path'

import { expect, test } from 'vitest'

import { type KitFile, kitFiles } from './kit-files.ts'

interface StyleHeights {
  height: string | null
  lineHeight: string | null
}

const STYLE_STARTS = ': {'

function readSetting(line: string, settingName: string): string | null {
  const start = `${settingName}: `
  const words = line.trim()

  if (words.startsWith(start) == false) {
    return null
  }

  return words.slice(start.length)
}

// Reads the code line by line, as the formatter writes one setting on each.
function hasTextWithFixedHeight({ source }: KitFile): boolean {
  let style: StyleHeights = { height: null, lineHeight: null }

  for (const line of source.split('\n')) {
    if (line.endsWith(STYLE_STARTS)) {
      style = { height: null, lineHeight: null }
    }

    style.height = readSetting(line, 'height') ?? style.height
    style.lineHeight = readSetting(line, 'lineHeight') ?? style.lineHeight

    if (style.height != null && style.height == style.lineHeight) {
      return true
    }
  }

  return false
}

// Some texts stand in a part that can't grow, such as the letter of a flap. They
// say how far they follow the text size of the phone.
const foldersWithLimitedText = new Set(
  kitFiles
    .filter(function limitsItsText({ source }) {
      return (
        source.includes('maxFontSizeMultiplier={') ||
        source.includes('allowFontScaling={false}')
      )
    })
    .map(function readFolder({ path }) {
      return dirname(path)
    }),
)

test('the letters of a text are not cut when a phone shows larger text', function growsWithItsLetters() {
  const filesThatCutText = kitFiles
    .filter(function drawsSomething({ path }) {
      return path.endsWith('.tsx')
    })
    .filter(hasTextWithFixedHeight)
    .filter(function hasNoLimit({ path }) {
      return foldersWithLimitedText.has(dirname(path)) == false
    })
    .map(function readPath({ path }) {
      return path
    })

  expect(filesThatCutText).toEqual([])
})
