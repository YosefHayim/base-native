import type { Meta, StoryObj } from '@storybook/react-native'
import { readClockLabel, VideoPlayer } from 'base-native/video-player'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/video-player.json'

const CLIP_WAIT_MILLISECONDS = 8000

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

async function pressSeekLine(step: PlayStep) {
  await pressPlay(step)

  const { canvas, userEvent } = step

  // Seeking does nothing until the player knows how long the clip is.
  await waitFor(async function durationIsShown() {
    await expect(canvas.queryAllByText('0:00').length).toBeLessThan(2)
  })

  const seekLine = canvas.getByRole('button', { name: 'Seek' })

  await userEvent.click(seekLine)
  await new Promise(function settle(resolve) {
    setTimeout(resolve, 300)
  })

  await expect(document.querySelector('video')).not.toBeNull()
  await expect(canvas.getByRole('button', { name: 'Seek' })).toBeVisible()
}

export const SeeksOnTheWeb: Story = {
  play: pressSeekLine,
}

async function checkLengthBeforePlaying({ canvas }: PlayStep) {
  await waitFor(
    async function lengthIsShown() {
      const clip = document.querySelector('video')

      if (clip == null) {
        throw new Error('video missing')
      }

      await expect(clip.paused).toBe(true)
      await expect(clip.duration).toBeGreaterThan(0)

      const length = readClockLabel(clip.duration)

      await expect(canvas.getByText(length)).toBeVisible()
    },
    { timeout: CLIP_WAIT_MILLISECONDS },
  )
}

export const ShowsLengthBeforePlaying: Story = {
  play: checkLengthBeforePlaying,
}

async function checkUnknownLengthIsHidden({ canvas }: PlayStep) {
  await expect(canvas.queryAllByText('0:00')).toHaveLength(1)
}

export const HidesUnknownLength: Story = {
  render: function BrokenClipStory() {
    return <VideoPlayer videoUrl="/missing-clip.mp4" />
  },
  play: checkUnknownLengthIsHidden,
}

async function checkSoundButtonsDiffer({ canvas, userEvent }: PlayStep) {
  const mute = canvas.getByRole('button', { name: 'Mute' })
  const volume = canvas.getByRole('button', { name: 'Volume' })

  await expect(volume.innerHTML).not.toBe(mute.innerHTML)

  const loudMarks = volume.innerHTML

  await userEvent.click(volume)

  await expect(volume.innerHTML).not.toBe(loudMarks)
}

export const SoundButtonsDiffer: Story = {
  render: function LargeClipStory() {
    return <VideoPlayer size="lg" videoUrl={copy.sampleUrl} />
  },
  play: checkSoundButtonsDiffer,
}
