import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import {
  ButtonsThatTurnOff,
  listedButtons,
  TURN_ON_AGAIN,
} from '@/stories/steps/buttons-that-turn-off'
import { holdFrames } from '@/stories/steps/held-frames'
import {
  type ColorBehindWords,
  drawPageWithoutWords,
  measureColorsBehindWords,
  readOpacity,
} from '@/stories/steps/words-contrast'

const meta = {
  title: 'Button that turns off',
  component: ButtonsThatTurnOff,
  args: { colorMode: 'light', speed: 'normal' },
} satisfies Meta<typeof ButtonsThatTurnOff>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface WordsInFrame {
  label: string
  opacity: number
  colors: ColorBehindWords[]
}

const READABLE_CONTRAST = 3
// Colors have whole numbers, so the same contrast can differ a little.
const ROUNDING = 0.05
const WHOLE_SHARE = 0.999
// The words change their color when the old one has left half of their plate.
const READABLE_SHARE_WHILE_DRAINING = 0.4
// Half a second, a little longer than the longest change.
const FRAMES_OF_A_CHANGE = 30

async function lookAtWords({ canvas, canvasElement }: PlayStep) {
  const page = await drawPageWithoutWords(canvasElement)

  return listedButtons.map(function lookAtButton({ label }): WordsInFrame {
    const words = canvas.getByText(label)

    return {
      label,
      opacity: readOpacity(words),
      colors: measureColorsBehindWords(page, words),
    }
  })
}

// The words before the change, and then in each frame of it.
async function filmWords(step: PlayStep, startChange: () => Promise<void>) {
  const film = await lookAtWords(step)
  const { showNextFrame, letFramesGo } = holdFrames()

  let filmedFrames = 0

  await startChange()

  while (filmedFrames < FRAMES_OF_A_CHANGE) {
    film.push(...(await lookAtWords(step)))
    showNextFrame()
    filmedFrames += 1
  }

  letFramesGo()

  return film
}

function readLowestContrast({ colors }: WordsInFrame) {
  const contrasts = colors.map(function readContrast({ contrast }) {
    return contrast
  })

  return Math.min(...contrasts)
}

function readReadableShare({ colors }: WordsInFrame, neededContrast: number) {
  let readableShare = 0

  for (const { contrast, share } of colors) {
    if (contrast >= neededContrast) {
      readableShare += share
    }
  }

  return readableShare
}

async function expectReadableWords(film: WordsInFrame[]) {
  for (const { label, isDraining } of listedButtons) {
    const [before, ...changing] = film.filter(function showsButton(frame) {
      return frame.label == label
    })
    const after = changing.at(-1)

    if (before == null || after == null) {
      throw new Error(`${label} was not filmed`)
    }

    const neededOpacity = Math.min(before.opacity, after.opacity)
    const restingContrast = Math.min(
      readLowestContrast(before),
      readLowestContrast(after),
    )
    const neededContrast =
      Math.min(READABLE_CONTRAST, restingContrast) - ROUNDING
    let neededShare = WHOLE_SHARE

    if (isDraining) {
      neededShare = READABLE_SHARE_WHILE_DRAINING
    }

    for (const [frameNumber, frame] of changing.entries()) {
      const moment = `${label}, frame ${frameNumber}`
      const readableShare = readReadableShare(frame, neededContrast)

      await expect(frame.opacity, moment).toBeGreaterThanOrEqual(neededOpacity)
      await expect(readableShare, moment).toBeGreaterThanOrEqual(neededShare)
    }
  }
}

async function readsWordsOfEveryButton(step: PlayStep) {
  const { canvas, userEvent } = step

  async function pressEveryButton() {
    for (const { label } of listedButtons) {
      const button = canvas.getByRole('button', { name: label })

      await userEvent.click(button)
      await expect(button, label).toHaveAttribute('aria-disabled', 'true')
    }
  }

  async function turnEveryButtonOn() {
    await userEvent.click(canvas.getByRole('button', { name: TURN_ON_AGAIN }))
  }

  await expectReadableWords(await filmWords(step, pressEveryButton))
  await expectReadableWords(await filmWords(step, turnEveryButtonOn))
}

export const ToTryByHand: Story = {}

export const WordsStayReadableInLight: Story = {
  play: readsWordsOfEveryButton,
}

export const WordsStayReadableInDark: Story = {
  args: { colorMode: 'dark' },
  play: readsWordsOfEveryButton,
}

export const WordsStayReadableWithLessMotion: Story = {
  args: { speed: 'off' },
  play: readsWordsOfEveryButton,
}
