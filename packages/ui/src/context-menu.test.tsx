import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from './context-menu'

function renderMenu(defaultOpen: boolean, onSelect?: () => void) {
  return render(
    <ContextMenu defaultOpen={defaultOpen}>
      <ContextMenuTrigger>File</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem {...(onSelect ? { onSelect } : {})}>
          Rename
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>,
  )
}

async function showsTheMenuWhenOpen() {
  const view = await renderMenu(true)

  expect(view.getByRole('button')).toBeTruthy()
  expect(view.getByRole('menuitem')).toBeTruthy()
  expect(view.getByText('Rename')).toBeTruthy()
}

async function hidesTheMenuWhenClosed() {
  const view = await renderMenu(false)

  expect(view.queryByRole('menuitem')).toBeNull()
  expect(view.queryByText('Rename')).toBeNull()
}

async function callsTheSelectedItem() {
  const onSelect = vi.fn()
  const view = await renderMenu(true, onSelect)

  await fireEvent.press(view.getByRole('menuitem'))

  expect(onSelect).toHaveBeenCalledTimes(1)
}

describe('ContextMenu', function describeContextMenu() {
  test('shows the menu when open', showsTheMenuWhenOpen)
  test('hides the menu when closed', hidesTheMenuWhenClosed)
  test('calls the selected item', callsTheSelectedItem)
})
