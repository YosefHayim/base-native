import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from './menubar'

async function rendersABarWithAClosedMenu() {
  const view = await render(
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Save</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>,
  )
  const bars = view.root?.queryAll(function findBar(node) {
    return node.props['accessibilityRole'] == 'menubar'
  })

  expect(view.getByText('File')).toBeTruthy()
  expect(bars).toHaveLength(1)
  expect(view.queryByText('Save')).toBeNull()
}

async function opensTheMenuAndSelectsAnItem() {
  const onSelect = vi.fn()
  const view = await render(
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onSelect={onSelect}>Save</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText('Save')).toBeTruthy()

  const [item] =
    view.root?.queryAll(function findItem(node) {
      return node.props['accessibilityRole'] == 'menuitem'
    }) ?? []

  if (item == null) {
    throw new Error('item missing')
  }

  await fireEvent.press(item)

  expect(onSelect).toHaveBeenCalledTimes(1)
}

describe('Menubar', function describeMenubar() {
  test('renders a bar with a closed menu', rendersABarWithAClosedMenu)
  test('opens the menu and selects an item', opensTheMenuAndSelectsAnItem)
})
