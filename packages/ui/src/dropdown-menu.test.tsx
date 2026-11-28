import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu'

async function selectsAnItemAndAsksToClose() {
  const onOpenChange = vi.fn()
  const onSelect = vi.fn()
  const view = await render(
    <DropdownMenu onOpenChange={onOpenChange} open>
      <DropdownMenuTrigger>
        <Text>Actions</Text>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={onSelect}>Edit</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  )

  await fireEvent.press(view.getByRole('menuitem', { name: 'Edit' }))

  expect(onSelect).toHaveBeenCalledTimes(1)
  expect(onOpenChange).toHaveBeenCalledWith(false)
}

describe('DropdownMenu', function describeDropdownMenu() {
  test('selects an item and asks to close', selectsAnItemAndAsksToClose)
})
