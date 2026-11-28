import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { ToggleGroup, ToggleGroupItem } from './toggle-group'

async function choosesASingleItem() {
  const onValueChange = vi.fn()
  const view = await render(
    <ToggleGroup entrance="none" onValueChange={onValueChange} type="single">
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
    </ToggleGroup>,
  )

  await fireEvent.press(view.getByText('Bold'))

  expect(onValueChange).toHaveBeenCalledWith('bold')
}

async function marksTheGivenChoiceAsSelected() {
  const view = await render(
    <ToggleGroup entrance="none" type="single" value="italic">
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
    </ToggleGroup>,
  )

  expect(view.getByText('Italic').parent!.props['accessibilityState']).toEqual({
    disabled: false,
    selected: true,
  })
}

async function blocksPressWhenTheGroupIsDisabled() {
  const onValueChange = vi.fn()
  const view = await render(
    <ToggleGroup
      disabled
      entrance="none"
      onValueChange={onValueChange}
      type="single"
    >
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
    </ToggleGroup>,
  )

  await fireEvent.press(view.getByText('Bold'))

  expect(onValueChange).not.toHaveBeenCalled()
}

describe('ToggleGroup', function describeToggleGroup() {
  test('chooses a single item', choosesASingleItem)
  test('marks the given choice as selected', marksTheGivenChoiceAsSelected)
  test(
    'blocks press when the group is disabled',
    blocksPressWhenTheGroupIsDisabled,
  )
})
