import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const folder = fileURLToPath(new URL('.', import.meta.url))

// These two only shrink a little under a finger. Nothing travels.
const CONTROLS_THAT_ONLY_SHRINK_WHEN_PRESSED = ['stepper.tsx', 'toggle.tsx']

// A new page or a new answer starts at its top at once, a calendar at its first
// hour, a list of countries at the found one, and a field in a sheet is above
// the keyboard at once. Nobody sees them scroll.
const CONTROLS_THAT_ONLY_JUMP = [
  'screen-frame.tsx',
  'search-screen.tsx',
  'phone-field-country-list.tsx',
  'event-calendar-hours.tsx',
  'sheet-body.tsx',
  'data-table-scroller.tsx',
  'data-table-scroller.web.tsx',
]

// These move whatever a control gives them, so the control has to ask. The theme
// button never starts a scene for a person who wants less motion.
const FILES_MOVED_BY_A_CONTROL = [
  'endless-move.tsx',
  'endless-move.web.tsx',
  'theme-scene-pages.tsx',
  'theme-scene-stage.web.tsx',
]

function isMoving(source) {
  if (source.includes('<EndlessMove')) {
    return true
  }

  const isAnimated =
    source.includes('Animated.timing') ||
    source.includes('Animated.spring') ||
    source.includes('Animated.decay')

  const changesPlaceOrSize =
    source.includes('translateX') ||
    source.includes('translateY') ||
    source.includes('scale') ||
    source.includes('rotate')

  const scrollsByItself = source.includes('scrollTo')

  return scrollsByItself || (isAnimated && changesPlaceOrSize)
}

const movingControls = readdirSync(folder).filter(
  function isMovingControl(fileName) {
    if (fileName.endsWith('.tsx') == false) {
      return false
    }

    if (
      CONTROLS_THAT_ONLY_SHRINK_WHEN_PRESSED.includes(fileName) ||
      FILES_MOVED_BY_A_CONTROL.includes(fileName)
    ) {
      return false
    }

    if (CONTROLS_THAT_ONLY_JUMP.includes(fileName)) {
      return false
    }

    const source = readFileSync(`${folder}${fileName}`, 'utf8')

    return isMoving(source)
  },
)

test('every control that moves asks whether the person wants less motion', function asksForLessMotion() {
  const controlsThatNeverAsk = movingControls.filter(
    function neverAsks(fileName) {
      const source = readFileSync(`${folder}${fileName}`, 'utf8')

      // The time scale is 0 for a person who wants less motion.
      const asks =
        source.includes('useReducedMotion()') ||
        source.includes('useTimeScale()')

      return asks == false
    },
  )

  expect(movingControls).toContain('entrance.tsx')
  expect(movingControls).toContain('spinner.tsx')
  expect(controlsThatNeverAsk).toEqual([])
})
