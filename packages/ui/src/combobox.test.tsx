import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from './combobox'

function renderCombobox(onValueChange?: (picked: string | null) => void) {
  return render(
    <Combobox {...(onValueChange ? { onValueChange } : {})}>
      <ComboboxTrigger>
        <ComboboxValue>Pick a color</ComboboxValue>
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="blue">Blue</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  )
}

async function opensTheChoicesFromTheTrigger() {
  const view = await renderCombobox()

  expect(view.queryByText('Blue')).toBeNull()

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText('Pick a color')).toBeTruthy()
  expect(view.getByText('Blue')).toBeTruthy()
}

async function publishesThePickedChoice() {
  const onValueChange = vi.fn()
  const view = await renderCombobox(onValueChange)

  await fireEvent.press(view.getByRole('button'))
  await fireEvent.press(view.getByText('Blue'))

  expect(onValueChange).toHaveBeenCalledWith('blue')
  expect(view.getByText('Blue')).toBeTruthy()
}

describe('Combobox', function describeCombobox() {
  test('opens the choices from the trigger', opensTheChoicesFromTheTrigger)
  test('publishes the picked choice', publishesThePickedChoice)
})
