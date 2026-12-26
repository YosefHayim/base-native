import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/scratch-card.json'
import { ScratchCardPreview } from '@/pages/scratch-card-preview'
import { ScratchCardShowcase } from '@/pages/scratch-card-showcase'

const meta = {
  title: 'Scratch card',
  component: ScratchCardShowcase,
} satisfies Meta<typeof ScratchCardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const FIRST_GIFT = 'A free flat white'
const SECOND_GIFT = 'A warm pastel de nata'

async function scratchRows(
  { canvas, userEvent }: PlayStep,
  rows: readonly number[],
) {
  const foil = canvas.getByRole('img', { name: copy.scratchLabel })
  const place = foil.getBoundingClientRect()

  for (const row of rows) {
    const clientY = place.top + place.height * row
    const start = { clientX: place.left + 4, clientY }
    const end = { clientX: place.right - 4, clientY }

    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: foil, coords: start },
      { target: foil, coords: end },
      { keys: '[/MouseLeft]', target: foil, coords: end },
    ])
  }
}

function waitForNextPicture() {
  return new Promise(function askForPicture(finishWaiting) {
    requestAnimationFrame(finishWaiting)
  })
}

async function scratchUntilTheGiftShows(step: PlayStep) {
  const { canvas, userEvent } = step

  // The card knows its own size only after its first picture.
  await waitForNextPicture()
  await waitForNextPicture()

  await scratchRows(step, [0.15])
  await expect(canvas.getByText(copy.showcaseCovered)).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.revealLabel }),
  ).toBeVisible()

  await scratchRows(step, [0.4, 0.65])
  await waitFor(function expectNoCover() {
    expect(canvas.queryByRole('button', { name: copy.revealLabel })).toBeNull()
  })

  await userEvent.click(canvas.getByText(copy.showcaseAgain))
  await expect(canvas.getByText(SECOND_GIFT)).toBeInTheDocument()
  await expect(
    canvas.getByRole('button', { name: copy.revealLabel }),
  ).toBeVisible()
}

async function revealWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const gift = canvas.getByText(FIRST_GIFT)

  await expect(gift.closest('[aria-hidden="true"]')).not.toBeNull()

  await userEvent.tab()
  await expect(
    canvas.getByRole('button', { name: copy.revealLabel }),
  ).toHaveFocus()
  await userEvent.keyboard('{Enter}')

  await waitFor(function expectFocusOnGift() {
    expect(gift.closest('[aria-hidden="true"]')).toBeNull()
    expect(gift.parentElement).toHaveFocus()
  })
}

async function coverThePinAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.pinRevealLabel }),
  )
  await userEvent.click(
    await canvas.findByRole('button', { name: copy.pinCover }),
  )

  await expect(
    await canvas.findByRole('button', { name: copy.pinRevealLabel }),
  ).toBeInTheDocument()
  await expect(canvas.queryByRole('button', { name: copy.pinCover })).toBeNull()
}

function showPreview() {
  return <ScratchCardPreview />
}

export const Scratched: Story = { play: scratchUntilTheGiftShows }

export const RevealedByKeyboard: Story = { play: revealWithTheKeyboard }

export const CoveredAgain: Story = {
  render: showPreview,
  play: coverThePinAgain,
}
