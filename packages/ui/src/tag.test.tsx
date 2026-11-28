import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Tag } from './tag'

async function showsTheLabel() {
  const view = await render(<Tag entrance="none" label="Design" />)

  expect(view.getByText('Design')).toBeTruthy()
  expect(view.queryByRole('button')).toBeNull()
}

async function callsClose() {
  const onClose = vi.fn()
  const view = await render(
    <Tag entrance="none" label="Design" onClose={onClose} />,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onClose).toHaveBeenCalledTimes(1)
}

describe('Tag', function describeTag() {
  test('shows the label without a close button', showsTheLabel)
  test('calls onClose when the close button is pressed', callsClose)
})
