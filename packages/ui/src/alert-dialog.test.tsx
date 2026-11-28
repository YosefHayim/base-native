import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog'

async function opensFromTheTrigger() {
  const onOpenChange = vi.fn()
  const view = await render(
    <AlertDialog onOpenChange={onOpenChange}>
      <AlertDialogTrigger>
        <Text>Open dialog</Text>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Discard changes?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
      </AlertDialogContent>
    </AlertDialog>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onOpenChange).toHaveBeenCalledWith(true)
  expect(view.getByText('Discard changes?')).toBeTruthy()
  expect(view.getByText('This cannot be undone.')).toBeTruthy()
}

async function callsTheActionAndCloses() {
  const onPress = vi.fn()
  const onOpenChange = vi.fn()
  const view = await render(
    <AlertDialog defaultOpen onOpenChange={onOpenChange}>
      <AlertDialogTrigger>
        <Text>Open dialog</Text>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Discard changes?</AlertDialogTitle>
        <AlertDialogCancel>
          <Text>Cancel</Text>
        </AlertDialogCancel>
        <AlertDialogAction onPress={onPress}>
          <Text>Discard</Text>
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>,
  )

  await fireEvent.press(view.getByText('Discard'))

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(onOpenChange).toHaveBeenCalledWith(false)
}

describe('AlertDialog', function describeAlertDialog() {
  test('opens from the trigger', opensFromTheTrigger)
  test('calls the action and closes', callsTheActionAndCloses)
})
