import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { Lyrics } from 'touchmade/lyrics'

import copy from '@/copy/lyrics.json'
import { LyricsShowcase } from '@/examples/media/lyrics-showcase'

const meta = {
  title: 'Lyrics',
  component: LyricsShowcase,
} satisfies Meta<typeof LyricsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const sungLine = 'I can read the whole street by the glow'
const nextLine = 'If you ever get home and the stairs are too long'
const violinLine = 'The boy on the third floor is learning violin'

async function tapALine({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getAllByRole('button', { name: sungLine })[0],
  ).toHaveAttribute('aria-current', 'true')

  const sung = canvas.getAllByRole('button', { name: sungLine })[0]
  const violin = canvas.getByRole('button', { name: violinLine })

  await waitFor(async function startsInTheMiddle() {
    await expect(readDistanceFromMiddle(canvas, sung)).toBeLessThan(4)
  })
  await userEvent.click(violin)

  await expect(violin).toHaveAttribute('aria-current', 'true')
  await waitFor(async function standsInTheMiddle() {
    await expect(readDistanceFromMiddle(canvas, violin)).toBeLessThan(4)
  })
}

async function readAloneAndComeBack({ canvas, userEvent }: PlayStep) {
  const words = canvas.getByRole('group', { name: copy.sampleLabel })
  const sung = canvas.getAllByRole('button', { name: sungLine })[0]

  await waitFor(async function startsInTheMiddle() {
    await expect(readDistanceFromMiddle(canvas, sung)).toBeLessThan(4)
  })

  words.scrollTop += 300
  await waitFor(async function offersTheWayBack() {
    await expect(canvas.getByText('Back to the song')).toBeVisible()
  })

  await userEvent.click(canvas.getByText('Back to the song'))
  await waitFor(async function isBack() {
    await expect(readDistanceFromMiddle(canvas, sung)).toBeLessThan(4)
  })
  await expect(canvas.queryByText('Back to the song')).toBeNull()
}

function readDistanceFromMiddle(
  canvas: PlayStep['canvas'],
  line: HTMLElement | undefined,
): number {
  if (line == null) {
    return Infinity
  }

  const words = canvas.getByRole('group', { name: copy.sampleLabel })
  const frame = words.getBoundingClientRect()
  const place = line.getBoundingClientRect()
  const frameMiddle = frame.top + frame.height / 2

  return Math.abs(place.top + place.height / 2 - frameMiddle)
}

async function singToTheNextLine({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.playLabel }))

  await waitFor(async function nextLineIsSung() {
    await expect(
      canvas.getByRole('button', { name: nextLine }),
    ).toHaveAttribute('aria-current', 'true')
  }, LONG_WAIT)
}

const LONG_WAIT = { timeout: 7000 }

function showWordsToRead() {
  return <Lyrics lines={copy.exampleLines} position={0} />
}

async function onlyReadTheWords({ canvas }: PlayStep) {
  await expect(canvas.getByText('It hangs by the door')).toBeInTheDocument()
  await expect(canvas.queryAllByRole('button')).toHaveLength(0)
}

export const TappingALineJumpsThere: Story = {
  play: tapALine,
}

export const ScrollingPausesTheFollowing: Story = {
  play: readAloneAndComeBack,
}

export const TheWordsFollowTheSong: Story = {
  play: singToTheNextLine,
}

export const WordsOnlyToRead: Story = {
  render: showWordsToRead,
  play: onlyReadTheWords,
}
