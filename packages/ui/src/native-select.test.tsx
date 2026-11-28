import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { NativeSelect, NativeSelectOption } from './native-select'

async function showsTheChosenOption() {
  const view = await render(
    <NativeSelect defaultValue="pear">
      <NativeSelectOption value="apple">Apple</NativeSelectOption>
      <NativeSelectOption value="pear">Pear</NativeSelectOption>
    </NativeSelect>,
  )
  const triggers = view.root?.queryAll(function findTrigger(node) {
    return node.props['accessibilityRole'] == 'combobox'
  })

  expect(view.getAllByText('Pear')).toHaveLength(2)
  expect(triggers?.[0]?.props['accessibilityState'].expanded).toBe(false)
}

async function reportsThePickedOption() {
  const onValueChange = vi.fn()
  const view = await render(
    <NativeSelect defaultValue="pear" onValueChange={onValueChange}>
      <NativeSelectOption value="apple">Apple</NativeSelectOption>
      <NativeSelectOption value="pear">Pear</NativeSelectOption>
    </NativeSelect>,
  )

  await fireEvent.press(view.getByText('Apple'))

  expect(onValueChange).toHaveBeenCalledWith('apple')
}

describe('NativeSelect', function describeNativeSelect() {
  test('shows the chosen option', showsTheChosenOption)
  test('reports the picked option', reportsThePickedOption)
})
