import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { PlayButton } from './play-button'

async function callsOnPress() {
  const onPress = vi.fn()
  const view = await render(<PlayButton onPress={onPress} />)

  await fireEvent.press(view.getByRole('button'))

  expect(onPress).toHaveBeenCalledTimes(1)
}

async function drawsThePauseBars() {
  const play = await render(<PlayButton />)
  const playPaths = play.root?.queryAll(function findPath(node) {
    return node.type == 'Path'
  })
  const pause = await render(<PlayButton mark="pause" />)
  const pauseBars = pause.root?.queryAll(function findRect(node) {
    return node.type == 'Rect'
  })

  expect(playPaths).toHaveLength(1)
  expect(pauseBars).toHaveLength(2)
}

describe('PlayButton', function describePlayButton() {
  test('calls onPress', callsOnPress)
  test('draws the pause bars', drawsThePauseBars)
})
