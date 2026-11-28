import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Kbd, KbdGroup } from './kbd'

async function rendersTheKey() {
  const view = await render(<Kbd>⌘</Kbd>)

  expect(view.getByText('⌘')).toBeTruthy()
}

async function rendersKeysInAGroup() {
  const view = await render(
    <KbdGroup>
      <Kbd>A</Kbd>
      <Kbd>B</Kbd>
    </KbdGroup>,
  )

  expect(view.getByText('A')).toBeTruthy()
  expect(view.getByText('B')).toBeTruthy()
}

describe('Kbd', function describeKbd() {
  test('renders the key', rendersTheKey)
  test('renders keys in a group', rendersKeysInAGroup)
})
