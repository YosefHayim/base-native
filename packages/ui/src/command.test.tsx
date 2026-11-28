import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from './command'

function renderCommand(onSelect?: () => void) {
  return render(
    <Command>
      <CommandInput />
      <CommandList>
        <CommandItem {...(onSelect ? { onSelect } : {})} value="Copy">
          Copy
        </CommandItem>
        <CommandEmpty>No results</CommandEmpty>
      </CommandList>
    </Command>,
  )
}

async function callsThePressedCommand() {
  const onSelect = vi.fn()
  const view = await renderCommand(onSelect)

  await fireEvent.press(view.getByText('Copy'))

  expect(onSelect).toHaveBeenCalledTimes(1)
}

async function filtersOutCommandsThatDoNotMatch() {
  const view = await renderCommand()
  const field = view.root!.queryAll(function isTextInput(node) {
    return node.type == 'TextInput'
  })[0]!

  await fireEvent(field, 'changeText', 'zzz')

  expect(view.queryByText('Copy')).toBeNull()
  expect(view.getByText('No results')).toBeTruthy()
}

describe('Command', function describeCommand() {
  test('calls the pressed command', callsThePressedCommand)
  test(
    'filters out commands that do not match',
    filtersOutCommandsThatDoNotMatch,
  )
})
