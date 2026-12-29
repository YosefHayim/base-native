import { expect, test } from 'vitest'
import { scrollRules } from '@/docs/window/scroll-rules'
import { writeCursorRules } from './cursors'

const cursorRules = writeCursorRules()

test('people without a mouse, or with more contrast, keep their own cursor', () => {
  const [conditions] = cursorRules.split('{')

  expect(conditions).toContain('(hover:hover)')
  expect(conditions).toContain('(pointer:fine)')
  expect(conditions).toContain('(prefers-contrast:no-preference)')
  expect(conditions).toContain('(forced-colors:none)')
})

test('a cursor never makes the browser look at the whole page again when something moves', () => {
  expect(cursorRules).not.toContain(':has(')
})

test('every cursor has a picture for sharp screens and one of the system', () => {
  const systemCursors = [
    'default',
    'text',
    'pointer',
    'grab',
    'grabbing',
    'ew-resize',
    'ns-resize',
    'not-allowed',
  ]
  const sharpPictures = cursorRules.split(' 2x) ').length - 1

  expect(sharpPictures).toBe(systemCursors.length)

  for (const systemCursor of systemCursors) {
    expect(cursorRules).toContain(`,${systemCursor}!important}`)
  }
})

test('people without a mouse, or with forced colors, keep their own scrollbar', () => {
  const rules = scrollRules.join('')
  const [beforeCondition = '', afterCondition = ''] = rules.split(
    '@media (hover:hover) and (pointer:fine) and (forced-colors:none){',
  )

  expect(beforeCondition).not.toContain('::-webkit-scrollbar')
  expect(beforeCondition).not.toContain('scrollbar-width')
  expect(afterCondition).toContain('::-webkit-scrollbar-thumb')
})
