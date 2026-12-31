import { StyleSheet } from 'react-native'
import { expect, test, vi } from 'vitest'

import { AvatarPhoto } from './avatar-parts'

vi.mock('react', async function keepStateStill(readReact) {
  const react = await readReact<typeof import('react')>()

  function useStillState(first: unknown) {
    return [first, function keep() {}]
  }

  return { ...react, useState: useStillState }
})

test('a photo of the app is as large as the circle, not as its file', function fillsTheCircle() {
  const photo = AvatarPhoto({ src: 7, style: null, loadingStyle: null })
  const look = StyleSheet.flatten(photo?.props.style)

  expect(look).toMatchObject({ width: '100%', height: '100%' })
})
