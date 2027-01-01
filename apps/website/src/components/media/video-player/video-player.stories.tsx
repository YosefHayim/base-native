import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { readClockLabel, VideoPlayer } from 'touchmade/video-player'

import { FilmPlayer } from '@/sound/film-player'
import { films } from '@/sound/films'
import { wait } from '@/stories/steps/wait'

const CLIP_WAIT_MILLISECONDS = 8000

function ClipStory() {
  return (
    <VideoPlayer
      showThumbnailOverlay
      size="md"
      thumbnailUrl={films.marble.posterAddress}
      videoUrl={films.marble.address}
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

async function countPlaySigns(step: PlayStep) {
  const { canvas } = step

  await expect(canvas.getAllByRole('button', { name: 'Play' })).toHaveLength(1)

  await pressPlay(step)

  await expect(canvas.getAllByRole('button', { name: 'Pause' })).toHaveLength(1)
  await expect(canvas.queryByRole('button', { name: 'Play' })).toBeNull()
}

export const OnePlaySignAtATime: Story = {
  play: countPlaySigns,
}

async function findFullScreenByName(step: PlayStep) {
  await pressPlay(step)

  const fullScreenButton = step.canvas.getByRole('button', {
    name: 'Full screen',
  })

  await expect(fullScreenButton).toBeVisible()
}

export const AScreenReaderSaysFullScreen: Story = {
  play: findFullScreenByName,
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
  await wait(300)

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
    return <VideoPlayer size="lg" videoUrl={films.marble.address} />
  },
  play: checkSoundButtonsDiffer,
}

async function pauseFromOutside(step: PlayStep) {
  const { canvas } = step
  const film = document.querySelector('video')

  // A film that started to load would have its length by now.
  await wait(1200)
  await expect(film?.readyState).toBe(HTMLMediaElement.HAVE_NOTHING)
  await expect(canvas.getByText('0:15')).toBeVisible()

  await pressPlay(step)
  await expect(canvas.queryByRole('button', { name: 'Play' })).toBeNull()

  film?.pause()
  await waitFor(async function buttonFollows() {
    await expect(
      canvas.getAllByRole('button', { name: 'Play' })[0],
    ).toBeVisible()
  })
}

export const LoadsOnThePressAndFollowsAPauseFromOutside: Story = {
  render: function FilmStory() {
    return <FilmPlayer film={films.marble} />
  },
  play: pauseFromOutside,
}
