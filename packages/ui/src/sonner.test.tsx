import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Toaster, toast } from './sonner'

async function showsTheQueuedMessage() {
  toast.success('Draft saved', {
    description: 'Your changes are safe.',
  })

  const view = await render(<Toaster duration={60000} entrance="none" />)

  expect(view.getByText('Draft saved')).toBeTruthy()
  expect(view.getByText('Your changes are safe.')).toBeTruthy()

  toast.dismiss()
}

async function callsTheToastAction() {
  const onActionPress = vi.fn()

  toast.error('Upload failed', {
    actionLabel: 'Retry',
    onActionPress,
  })

  const view = await render(<Toaster duration={60000} entrance="none" />)

  await fireEvent.press(view.getByRole('button', { name: 'Retry' }))

  expect(onActionPress).toHaveBeenCalledTimes(1)

  toast.dismiss()
}

describe('Toaster', function describeToaster() {
  test('shows the queued message', showsTheQueuedMessage)
  test('calls the toast action', callsTheToastAction)
})
