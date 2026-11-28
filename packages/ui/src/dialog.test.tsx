import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Dialog } from './dialog'

async function rendersTheTitleAndMessage() {
  const view = await render(
    <Dialog
      closeLabel="Close"
      isOpen
      message="This cannot be undone."
      title="Delete file"
      onOpenChange={vi.fn()}
    >
      {null}
    </Dialog>,
  )

  expect(view.getByRole('header', { name: 'Delete file' })).toBeTruthy()
  expect(view.getByText('This cannot be undone.')).toBeTruthy()
}

async function reportsTheCloseRequest() {
  const onOpenChange = vi.fn()
  const view = await render(
    <Dialog
      closeLabel="Close"
      isOpen
      message="This cannot be undone."
      title="Delete file"
      onOpenChange={onOpenChange}
    >
      {null}
    </Dialog>,
  )

  await fireEvent.press(view.getByRole('button', { name: 'Close' }))

  expect(onOpenChange).toHaveBeenCalledWith(false)
}

async function hidesTheCloseButton() {
  const view = await render(
    <Dialog
      closeLabel="Close"
      isOpen
      message="This cannot be undone."
      showCloseButton={false}
      title="Delete file"
      onOpenChange={vi.fn()}
    >
      {null}
    </Dialog>,
  )

  expect(view.queryByRole('button', { name: 'Close' })).toBeNull()
}

describe('Dialog', function describeDialog() {
  test('renders the title and message', rendersTheTitleAndMessage)
  test('reports the close request', reportsTheCloseRequest)
  test('hides the close button', hidesTheCloseButton)
})
