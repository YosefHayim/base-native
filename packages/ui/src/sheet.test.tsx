import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './sheet'

async function showsTheOpenSheet() {
  const view = await render(
    <Sheet defaultOpen entrance="none">
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Share desk</SheetTitle>
          <SheetDescription>Invite a teammate.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>,
  )

  expect(view.getByText('Share desk')).toBeTruthy()
  expect(view.getByText('Invite a teammate.')).toBeTruthy()
}

async function opensFromTheTrigger() {
  const onOpenChange = vi.fn()
  const view = await render(
    <Sheet entrance="none" onOpenChange={onOpenChange}>
      <SheetTrigger>
        <Text>Open sheet</Text>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle>Share desk</SheetTitle>
      </SheetContent>
    </Sheet>,
  )

  await fireEvent.press(view.getByRole('button', { name: 'Open sheet' }))

  expect(onOpenChange).toHaveBeenCalledWith(true)
  expect(view.getByText('Share desk')).toBeTruthy()
}

async function closesFromTheCloseButton() {
  const onOpenChange = vi.fn()
  const view = await render(
    <Sheet entrance="none" onOpenChange={onOpenChange} open>
      <SheetContent>
        <SheetTitle>Share desk</SheetTitle>
        <SheetClose>
          <Text>Done</Text>
        </SheetClose>
      </SheetContent>
    </Sheet>,
  )

  await fireEvent.press(view.getByRole('button', { name: 'Done' }))

  expect(onOpenChange).toHaveBeenCalledWith(false)
}

describe('Sheet', function describeSheet() {
  test('shows the open sheet', showsTheOpenSheet)
  test('opens from the trigger', opensFromTheTrigger)
  test('closes from the close button', closesFromTheCloseButton)
})
