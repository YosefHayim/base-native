import { fireEvent, render } from '@testing-library/react-native'
import { Pressable } from 'react-native'
import { describe, expect, test } from 'vitest'

import { Toaster, ToastProvider, ToastViewport, useToast } from './toast'

function ToastLauncher() {
  const shelf = useToast()

  function launch() {
    shelf.toast({ description: 'Check your inbox.', title: 'Invite sent' })
  }

  return <Pressable accessibilityRole="button" onPress={launch} />
}

async function showsThePublishedToast() {
  const view = await render(
    <ToastProvider>
      <ToastLauncher />
      <ToastViewport>
        <Toaster entrance="none" />
      </ToastViewport>
    </ToastProvider>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText('Invite sent')).toBeTruthy()
  expect(view.getByText('Check your inbox.')).toBeTruthy()
}

async function dismissesTheToast() {
  const view = await render(
    <ToastProvider>
      <ToastLauncher />
      <ToastViewport>
        <Toaster entrance="none" />
      </ToastViewport>
    </ToastProvider>,
  )

  await fireEvent.press(view.getByRole('button'))
  expect(view.getByText('Invite sent')).toBeTruthy()

  const buttons = view.getAllByRole('button')
  await fireEvent.press(buttons[1]!)

  expect(view.queryByText('Invite sent')).toBeNull()
}

describe('Toast', function describeToast() {
  test('shows the published toast', showsThePublishedToast)
  test('dismisses the toast', dismissesTheToast)
})
