import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { expect, test } from 'vitest'

import { writeWholeFileName } from '../command/component-files.ts'

const kitFolder = fileURLToPath(new URL('../src/', import.meta.url))

const WAYS_TO_KEEP_THE_FINGER = [
  'KEEP_FINGER',
  'keepFinger',
  'useSidewaysDrag',
  'useHeldFinger',
  // React Native itself keeps the finger here.
  'PanResponder.create',
]

const FILES_THAT_LET_THE_PAGE_SCROLL = [
  // They are held still or pressed, and a finger that moves wants the page.
  'approval-card-hold-button.tsx',
  'pill-pack-blister.tsx',
  'ripple-code.tsx',
  // They only pass on what the file next to them answers.
  'day-agenda-block.tsx',
  'toss-bin-slot.tsx',
]

const filesThatFollowAFinger = readdirSync(kitFolder, {
  recursive: true,
  encoding: 'utf8',
})
  .filter(function isKitFile(path) {
    const isSource = path.endsWith('.ts') || path.endsWith('.tsx')

    return isSource && path.includes('.test.') == false
  })
  .map(function readKitFile(path) {
    const filePath = `${kitFolder}${path}`
    const source = readFileSync(filePath, 'utf8')

    return { fileName: writeWholeFileName(filePath), source }
  })
  .filter(function followsFinger({ source }) {
    return source.includes('onResponderMove')
  })

// Android gives a finger that moves up or down to the page around a control,
// unless the control keeps it. The website's test asks the answer of every
// control that is on a page. This one also finds what only opens after a press.
test('every file that follows a finger decides who gets it on Android', function decidesWhoGetsIt() {
  const undecidedFiles = filesThatFollowAFinger
    .filter(function hasNoWayToKeepIt({ source }) {
      return (
        WAYS_TO_KEEP_THE_FINGER.some(function isUsed(way) {
          return source.includes(way)
        }) == false
      )
    })
    .map(function readFileName({ fileName }) {
      return fileName
    })

  expect(undecidedFiles.sort()).toEqual(FILES_THAT_LET_THE_PAGE_SCROLL.sort())
})
