import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, test } from 'vitest'

const kitFolder = fileURLToPath(new URL('.', import.meta.url))

function readFunction(fileName, functionName) {
  const source = readFileSync(`${kitFolder}${fileName}`, 'utf8')
  const lines = source.split('\n')
  const firstLine = lines.findIndex(function opensFunction(line) {
    return line.trimStart().startsWith(`function ${functionName}(`)
  })
  const indent = lines[firstLine].split('function')[0]
  const linesFromStart = lines.slice(firstLine)
  const lastLine = linesFromStart.indexOf(`${indent}}`)

  return linesFromStart.slice(0, lastLine).join('\n')
}

// Android hands a finger that moves up or down to the page around a control,
// unless the start of the touch answers true. Seen on a Galaxy A07: the page
// moved, and the control stopped halfway.
describe('a finger stays with the control in a scrolling page on Android', () => {
  test.each([
    ['toss-bin.tsx', 'holdThing', 'a thing on its way to the bin'],
    ['toss-bin.tsx', 'holdTopBall', 'a ball pulled out of the bin'],
    ['waiting-shutter.tsx', 'startPull', 'a shutter pulled down'],
    ['shutter-wheel.tsx', 'startHold', 'a wheel being turned'],
  ])('%s, %s: %s', function keepsFinger(fileName, functionName) {
    expect(readFunction(fileName, functionName)).toContain('return true')
  })
})
