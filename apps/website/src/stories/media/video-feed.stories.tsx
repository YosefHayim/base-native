import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/video-feed.json'
import { FilmFeed } from '@/examples/media/video-feed-player'

const meta = {
  title: 'Video feed',
  component: FilmFeed,
  args: { height: 580, playing: true },
} satisfies Meta<typeof FilmFeed>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const SEA = copy.clips.sea.title
const TRAIN = copy.clips.train.title

async function pauseAndPlay({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: `Pause, ${SEA}` }))

  const paused = await canvas.findByRole('button', { name: `Play, ${SEA}` })

  await userEvent.click(paused)
  await expect(
    await canvas.findByRole('button', { name: `Pause, ${SEA}` }),
  ).toBeInTheDocument()
}

async function goToNextClip({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: `Pause, ${SEA}` }))
  await canvas.findByRole('button', { name: `Play, ${SEA}` })

  await userEvent.click(canvas.getByRole('button', { name: 'Next clip' }))

  // The next one plays, although the first was paused.
  await waitFor(function seeNextClipPlay() {
    return expect(
      canvas.getByRole('button', { name: `Pause, ${TRAIN}` }),
    ).toBeInTheDocument()
  })
  await expect(
    canvas.queryByRole('button', { name: `Play, ${SEA}` }),
  ).toBeNull()
}

async function likeWithTwoTaps({ canvas, userEvent }: PlayStep) {
  await userEvent.dblClick(
    canvas.getByRole('button', { name: `Pause, ${SEA}` }),
  )

  const likeButton = canvas.getByRole('button', { name: copy.likeLabel })

  await expect(likeButton).toHaveAttribute('aria-pressed', 'true')
  await expect(canvas.getByText('1,285')).toBeInTheDocument()
  await expect(
    canvas.getByRole('button', { name: `Pause, ${SEA}` }),
  ).toBeInTheDocument()
}

async function moveWithKeys({ canvas, userEvent }: PlayStep) {
  const line = canvas.getByRole('slider', { name: 'Place in the clip' })

  line.focus()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}')

  await waitFor(function seeProgress() {
    const place = Number(line.getAttribute('aria-valuenow'))

    return expect(place).toBeGreaterThanOrEqual(20)
  })
}

function findFilms(): HTMLVideoElement[] {
  return Array.from(document.querySelectorAll('video'))
}

async function lookAroundWithoutPlaying({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Next clip' }))
  await expect(
    await canvas.findByRole('button', { name: `Play, ${TRAIN}` }),
  ).toBeInTheDocument()

  for (const film of findFilms()) {
    await expect(film.paused).toBe(true)
    await expect(film.networkState).toBe(HTMLMediaElement.NETWORK_IDLE)
    await expect(film.readyState).toBe(HTMLMediaElement.HAVE_NOTHING)
  }

  await userEvent.click(canvas.getByRole('button', { name: `Play, ${TRAIN}` }))

  await waitFor(async function onlyThisFilmMoves() {
    const movingFilms = findFilms().filter(function isMoving(film) {
      return film.paused == false && film.currentTime > 0
    })

    await expect(movingFilms).toHaveLength(1)
  }, SLOW)
}

const SLOW = { timeout: 6000 }

export const NothingPlaysBeforeAPress: Story = {
  args: { playing: false },
  play: lookAroundWithoutPlaying,
}

export const TapPausesAndPlays: Story = {
  play: pauseAndPlay,
}

export const NextClipPlays: Story = {
  play: goToNextClip,
}

export const TwoTapsLike: Story = {
  play: likeWithTwoTaps,
}

export const KeysMoveAlongTheFilm: Story = {
  play: moveWithKeys,
}
