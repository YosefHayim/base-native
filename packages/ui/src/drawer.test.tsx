import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from './drawer'

async function reportsOpenAndCloseRequests() {
  const onOpenChange = vi.fn()
  const view = await render(
    <Drawer onOpenChange={onOpenChange} open={false}>
      <DrawerTrigger>
        <Text>Open drawer</Text>
      </DrawerTrigger>
      <DrawerClose>
        <Text>Close drawer</Text>
      </DrawerClose>
      <DrawerContent>
        <DrawerTitle>Drawer title</DrawerTitle>
        <DrawerDescription>Drawer details</DrawerDescription>
      </DrawerContent>
    </Drawer>,
  )

  expect(view.getByText('Drawer title')).toBeTruthy()
  expect(view.getByText('Drawer details')).toBeTruthy()

  await fireEvent.press(view.getByRole('button', { name: 'Open drawer' }))
  await fireEvent.press(view.getByRole('button', { name: 'Close drawer' }))

  expect(onOpenChange).toHaveBeenNthCalledWith(1, true)
  expect(onOpenChange).toHaveBeenNthCalledWith(2, false)
}

describe('Drawer', function describeDrawer() {
  test('reports open and close requests', reportsOpenAndCloseRequests)
})
