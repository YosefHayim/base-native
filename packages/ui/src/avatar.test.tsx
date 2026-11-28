import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Avatar, AvatarFallback, AvatarImage } from './avatar'

async function showsTheFallbackLetters() {
  const view = await render(
    <Avatar>
      <AvatarFallback>AB</AvatarFallback>
    </Avatar>,
  )

  expect(view.getByText('AB')).toBeTruthy()
}

async function hidesAnImageThatFailsToLoad() {
  const view = await render(
    <Avatar>
      <AvatarImage alt="Ada" src="https://example.test/ada.png" />
    </Avatar>,
  )

  const picture = view.getByLabelText('Ada')

  expect(picture).toBeTruthy()

  await fireEvent(picture, 'error')

  expect(view.queryByLabelText('Ada')).toBeNull()
}

describe('Avatar', function describeAvatar() {
  test('shows the fallback letters', showsTheFallbackLetters)
  test('hides an image that fails to load', hidesAnImageThatFailsToLoad)
})
