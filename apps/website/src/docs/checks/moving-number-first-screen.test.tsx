import { renderToStaticMarkup } from 'react-dom/server'
import { Text } from 'react-native'
import { MovingNumber, type NumberEffect } from 'touchmade/parts/moving-number'
import { describe, expect, test } from 'vitest'

const sleepLength = '7 h 45'
const letterStyle = { color: 'rgb(9, 9, 11)', fontSize: 30 }

const plainText = renderToStaticMarkup(
  <Text style={letterStyle}>{sleepLength}</Text>,
)

// The page a server sends, before anything has moved.
function writeFirstScreen(effect: NumberEffect) {
  return renderToStaticMarkup(
    <MovingNumber effect={effect} style={letterStyle}>
      {sleepLength}
    </MovingNumber>,
  )
}

function isPlainTextWithoutEffect() {
  const withoutSetting = renderToStaticMarkup(
    <MovingNumber style={letterStyle}>{sleepLength}</MovingNumber>,
  )

  expect(withoutSetting).toBe(plainText)
  expect(writeFirstScreen('none')).toBe(plainText)
}

function showsThePlainText(effect: NumberEffect) {
  expect(writeFirstScreen(effect)).toContain(plainText)
}

describe('the first screen of a moving number', function describeFirstScreen() {
  test('is the plain text without an effect', isPlainTextWithoutEffect)

  test.each(['roll', 'slide', 'flip', 'fade', 'bounce', 'count'] as const)(
    'shows the plain text with %s',
    showsThePlainText,
  )
})
