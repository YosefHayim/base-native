import { render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { VideoSurface, type VideoSurfaceProps } from './video-surface'

function makeProps(videoUrl: string): VideoSurfaceProps {
  return {
    fullscreenAsk: 0,
    isMuted: false,
    isPlaying: false,
    onEnded: vi.fn(),
    onFullscreen: vi.fn(),
    onPlayFailed: vi.fn(),
    onSeekStep: vi.fn(),
    onTime: vi.fn(),
    onToggleMute: vi.fn(),
    onTogglePlay: vi.fn(),
    onVolumeStep: vi.fn(),
    playbackRate: 1,
    seekSeconds: 0,
    seekToken: 0,
    videoUrl,
    volume: 1,
  }
}

async function labelsItselfWithTheVideoUrl() {
  const view = await render(
    <VideoSurface {...makeProps('https://example.com/a.mp4')} />,
  )

  expect(view.getByLabelText('https://example.com/a.mp4')).toBeTruthy()
}

async function labelsEachSurfaceSeparately() {
  const view = await render(
    <>
      <VideoSurface {...makeProps('https://example.com/a.mp4')} />
      <VideoSurface {...makeProps('https://example.com/b.mp4')} />
    </>,
  )

  expect(view.getByLabelText('https://example.com/a.mp4')).toBeTruthy()
  expect(view.getByLabelText('https://example.com/b.mp4')).toBeTruthy()
}

describe('VideoSurface', function describeVideoSurface() {
  test('labels itself with the video url', labelsItselfWithTheVideoUrl)
  test('labels each surface separately', labelsEachSurfaceSeparately)
})
