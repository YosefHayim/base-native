import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { RadioGroup, RadioGroupItem } from './radio-group'

function renderGroup(onValueChange?: (selected: string) => void) {
  return render(
    <RadioGroup defaultValue="comfortable" onValueChange={onValueChange}>
      <RadioGroupItem value="comfortable">Comfortable</RadioGroupItem>
      <RadioGroupItem value="compact">Compact</RadioGroupItem>
    </RadioGroup>,
  )
}

async function showsTheSelectedChoice() {
  const view = await renderGroup()
  const groups = view.root?.queryAll(function findGroup(node) {
    return node.props.accessibilityRole == 'radiogroup'
  })
  const radios = view.root?.queryAll(function findRadio(node) {
    return node.props.accessibilityRole == 'radio'
  })

  expect(groups).toHaveLength(1)
  expect(view.getByText('Comfortable')).toBeTruthy()
  expect(view.getByText('Compact')).toBeTruthy()
  expect(radios?.[0]?.props.accessibilityState.checked).toBe(true)
  expect(radios?.[1]?.props.accessibilityState.checked).toBe(false)
}

async function reportsThePickedChoice() {
  const onValueChange = vi.fn()
  const view = await renderGroup(onValueChange)
  const radios = view.root?.queryAll(function findRadio(node) {
    return node.props.accessibilityRole == 'radio'
  })

  await fireEvent.press(radios?.[1])

  expect(onValueChange).toHaveBeenCalledWith('compact')
  expect(radios?.[1]?.props.accessibilityState.checked).toBe(true)
}

describe('RadioGroup', function describeRadioGroup() {
  test('shows the selected choice', showsTheSelectedChoice)
  test('reports the picked choice', reportsThePickedChoice)
})
