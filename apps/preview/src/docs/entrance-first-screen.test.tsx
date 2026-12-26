import { type Direction, DirectionProvider } from 'base-native/direction'
import { Entrance, type EntrancePreset } from 'base-native/entrance'
import { renderToStaticMarkup } from 'react-dom/server'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

// The page a server sends shows the first moment of the movement.
function writeFirstScreen(preset: EntrancePreset, direction: Direction) {
  return renderToStaticMarkup(
    <DirectionProvider direction={direction} entrance="none">
      <Entrance preset={preset}>
        <Text>Table for four</Text>
      </Entrance>
    </DirectionProvider>,
  )
}

function showsNoneAtOnce() {
  const firstScreen = writeFirstScreen('none', 'ltr')

  expect(firstScreen).not.toContain('opacity')
  expect(firstScreen).not.toContain('transform')
}

function startsFadeInPlace() {
  const firstScreen = writeFirstScreen('fade', 'ltr')

  expect(firstScreen).toContain('opacity:0')
  expect(firstScreen).not.toContain('translate')
}

function startsRiseEightPixelsLower() {
  const firstScreen = writeFirstScreen('rise', 'ltr')

  expect(firstScreen).toContain('opacity:0')
  expect(firstScreen).toContain('transform:translateY(8px)')
}

function startsWhereTheTextStarts() {
  expect(writeFirstScreen('slide-start', 'ltr')).toContain('translateX(-40px)')
  expect(writeFirstScreen('slide-start', 'rtl')).toContain('translateX(40px)')
  expect(writeFirstScreen('slide-end', 'rtl')).toContain('translateX(-40px)')
}

function hangsFromItsTop() {
  expect(writeFirstScreen('swing', 'ltr')).toContain('transform-origin:top')
}

describe('the first screen of an entrance', function describeFirstScreen() {
  test('none is there at once', showsNoneAtOnce)
  test('fade starts invisible and in place', startsFadeInPlace)
  test('rise starts eight pixels lower', startsRiseEightPixelsLower)
  test('slide-start starts where the text starts', startsWhereTheTextStarts)
  test('swing hangs from its top edge', hangsFromItsTop)
})
