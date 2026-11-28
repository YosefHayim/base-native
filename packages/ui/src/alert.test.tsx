import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Alert, AlertDescription, AlertTitle } from './alert'

async function showsTheAlertWords() {
  const view = await render(
    <Alert>
      <AlertTitle>Heads up</AlertTitle>
      <AlertDescription>Check the connection.</AlertDescription>
    </Alert>,
  )

  expect(view.getByText('Heads up').parent?.props.accessibilityRole).toBe(
    'alert',
  )
  expect(view.getByText('Heads up')).toBeTruthy()
  expect(view.getByText('Check the connection.')).toBeTruthy()
}

async function callsTheFloatingActions() {
  const onConfirm = vi.fn()
  const view = await render(
    <Alert
      confirmLabel="Retry"
      dismissLabel="Later"
      layout="floating"
      onConfirm={onConfirm}
    >
      <AlertTitle>Offline</AlertTitle>
    </Alert>,
  )

  await fireEvent.press(view.getByText('Retry'))

  expect(onConfirm).toHaveBeenCalledTimes(1)
  expect(view.getByText('Later')).toBeTruthy()
}

describe('Alert', function describeAlert() {
  test('shows the alert words', showsTheAlertWords)
  test('calls the floating actions', callsTheFloatingActions)
})
