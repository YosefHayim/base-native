import type { Meta, StoryObj } from '@storybook/react-native'
import { VideoPlayer } from 'base-native/video-player'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/video-player.json'

function ClipStory() {
  return (
    <VideoPlayer
      showThumbnailOverlay
      size="md"
      thumbnailUrl={copy.thumbnailUrl}
      videoUrl={copy.sampleUrl}
    />
  )
}

const meta = {
  title: 'Video player',
  component: ClipStory,
} satisfies Meta<typeof ClipStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressPlay({ canvas, userEvent }: PlayStep) {
  const playButtons = canvas.getAllByRole('button')
  const playButton = playButtons[0]
  const isMissing = playButton == null

  if (isMissing) {
    throw new Error('play button missing')
  }

  await userEvent.click(playButton)

  await waitFor(async function clipIsPlaying() {
    const clip = document.querySelector('video')
    const isClipMissing = clip == null

    if (isClipMissing) {
      throw new Error('video missing')
    }

    await expect(clip.paused).toBe(false)
  })
}

export const Clip: Story = {
  play: pressPlay,
}
