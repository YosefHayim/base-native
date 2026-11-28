import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { DirectionProvider, useDirection } from './direction'

function DirectionProbe() {
  return <Text>{useDirection()}</Text>
}

async function readsTheExplicitDirection() {
  const view = await render(
    <DirectionProvider direction="rtl">
      <DirectionProbe />
    </DirectionProvider>,
  )

  expect(view.getByText('rtl')).toBeTruthy()
}

async function readsTheDefaultDirection() {
  const view = await render(
    <DirectionProvider>
      <DirectionProbe />
    </DirectionProvider>,
  )

  expect(view.getByText('ltr')).toBeTruthy()
}

describe('DirectionProvider', function describeDirectionProvider() {
  test('reads the explicit direction', readsTheExplicitDirection)
  test('reads the default direction', readsTheDefaultDirection)
})
