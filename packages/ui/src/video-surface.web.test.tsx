import { render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import type { VideoSurfaceProps } from './video-surface'
import { VideoSurface } from './video-surface.web'

vi.mock('react', async function mockReactWithoutEffects(importOriginal) {
  const actual = await importOriginal<typeof import('react')>()

  return { ...actual, useEffect: function skipSurfaceEffects() {} }
})

interface RenderedNode {
  type?: string
  props?: Record<string, unknown>
  children?: RenderedNode[] | null
}

function findVideo(node: RenderedNode | null): RenderedNode | null {
  if (node == null) {
    return null
  }

  if (node.type == 'video') {
    return node
  }

  const children = node.children ?? []

  for (const child of children) {
    const found = findVideo(child)

    if (found != null) {
      return found
    }
  }

  return null
}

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

async function rendersTheClipSource() {
  const view = await render(
    <VideoSurface {...makeProps('https://example.com/clip.mp4')} />,
  )

  const clip = findVideo(view.toJSON() as unknown as RenderedNode)

  expect(clip?.props?.['src']).toBe('https://example.com/clip.mp4')
  expect(clip?.props?.['playsInline']).toBe(true)
  expect(clip?.props?.['preload']).toBe('metadata')
}

async function reportsPlaybackTime() {
  const props = makeProps('https://example.com/clip.mp4')
  const view = await render(<VideoSurface {...props} />)

  const clip = findVideo(view.toJSON() as unknown as RenderedNode)
  const onTimeUpdate = clip?.props?.['onTimeUpdate'] as (event: {
    currentTarget: { currentTime: number; duration: number }
  }) => void

  onTimeUpdate({ currentTarget: { currentTime: 12, duration: 60 } })

  expect(props.onTime).toHaveBeenCalledWith({
    currentSeconds: 12,
    durationSeconds: 60,
  })
}

describe('VideoSurface web', function describeVideoSurfaceWeb() {
  test('renders the clip source', rendersTheClipSource)
  test('reports playback time', reportsPlaybackTime)
})
