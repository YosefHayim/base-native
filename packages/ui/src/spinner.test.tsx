import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Spinner } from './spinner'

async function reportsTheLoadingStatus() {
  const view = await render(<Spinner entrance="none" />)

  expect(view.getByRole('status')).toBeTruthy()
  expect(view.getByLabelText('Loading')).toBeTruthy()
}

async function showsTheGivenLabel() {
  const view = await render(<Spinner entrance="none" label="Saving changes" />)

  expect(view.getByRole('status')).toBeTruthy()
  expect(view.getByText('Saving changes')).toBeTruthy()
}

describe('Spinner', function describeSpinner() {
  test('reports the loading status', reportsTheLoadingStatus)
  test('shows the given label', showsTheGivenLabel)
})
