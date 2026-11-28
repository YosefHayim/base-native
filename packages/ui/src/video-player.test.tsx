import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { VideoPlayer } from './video-player'

async function showsTheVideoSurfaceAndClock() {
  const view = await render(
    <VideoPlayer entrance="none" videoUrl="https://example.com/clip.mp4" />,
  )

  expect(view.getByLabelText('https://example.com/clip.mp4')).toBeTruthy()
  expect(view.getAllByText('0:00').length).toBeGreaterThan(0)
}

async function stepsUpThePlaybackRate() {
  const view = await render(
    <VideoPlayer
      entrance="none"
      size="lg"
      videoUrl="https://example.com/clip.mp4"
    />,
  )

  await fireEvent.press(view.getByText('1x'))

  expect(view.getByText('1.5x')).toBeTruthy()
}

describe('VideoPlayer', function describeVideoPlayer() {
  test('shows the video surface and clock', showsTheVideoSurfaceAndClock)
  test('steps up the playback rate', stepsUpThePlaybackRate)
})
