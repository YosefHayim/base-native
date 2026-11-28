import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from './sidebar'

async function showsTheLabelledTrigger() {
  const view = await render(
    <SidebarProvider>
      <SidebarTrigger>Menu</SidebarTrigger>
      <Sidebar>
        <SidebarContent>{null}</SidebarContent>
      </Sidebar>
    </SidebarProvider>,
  )

  expect(view.getByText('Menu')).toBeTruthy()
  expect(view.getByRole('button')).toBeTruthy()
}

async function callsTheMenuButton() {
  const onPress = vi.fn()
  const view = await render(
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onPress={onPress}>Overview</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>,
  )

  await fireEvent.press(view.getByRole('button', { name: 'Overview' }))

  expect(onPress).toHaveBeenCalledTimes(1)
}

async function reportsATriggerToggle() {
  const onOpenChange = vi.fn()
  const view = await render(
    <SidebarProvider defaultOpen onOpenChange={onOpenChange}>
      <SidebarTrigger>Menu</SidebarTrigger>
      <Sidebar />
    </SidebarProvider>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onOpenChange).toHaveBeenCalledWith(false)
}

describe('Sidebar', function describeSidebar() {
  test('shows the labelled trigger', showsTheLabelledTrigger)
  test('calls the menu button', callsTheMenuButton)
  test('reports a trigger toggle', reportsATriggerToggle)
})
