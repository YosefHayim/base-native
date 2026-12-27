import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/loading-cover.json'
import { LoadingCoverPreview } from '@/pages/loading-cover-preview'
import { LoadingCoverShowcase } from '@/pages/loading-cover-showcase'

const meta = {
  title: 'Loading cover',
  component: LoadingCoverShowcase,
} satisfies Meta<typeof LoadingCoverShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const ANSWER_TIME = { timeout: 5000 }

function showPreview() {
  return <LoadingCoverPreview />
}

async function changeFlight({ canvas, canvasElement, userEvent }: PlayStep) {
  const heightBefore = canvasElement.offsetHeight
  const takeEvening = canvas.getByRole('button', {
    name: copy.showcaseTakeEvening,
  })

  await userEvent.click(takeEvening)

  // The button is still seen, but nobody can use it, and the size stays.
  await expect(canvas.queryByRole('button')).toBeNull()
  await expect(takeEvening.closest('[inert]')).not.toBeNull()

  const [cover] = await canvas.findAllByText(copy.showcaseBusy)

  await expect(cover).toBeInTheDocument()
  await expect(canvasElement.offsetHeight).toBe(heightBefore)

  await expect(
    await canvas.findByText(copy.showcaseEveningLeaves, {}, ANSWER_TIME),
  ).toBeVisible()

  const goBack = await canvas.findByRole('button', {
    name: copy.showcaseTakeMorning,
  })

  await waitFor(async function hasFocusAgain() {
    await expect(goBack).toHaveFocus()
  })
  await expect(canvas.queryByText(copy.showcaseBusy)).toBeNull()
}

async function answerFast({ canvas, userEvent }: PlayStep) {
  const [, fastRefresh] = canvas.getAllByRole('button', {
    name: copy.sampleRefresh,
  })

  if (fastRefresh == null) {
    throw new Error('The fast card is missing')
  }

  await userEvent.click(fastRefresh)
  await expect(await canvas.findByText(copy.sampleNewAmount)).toBeVisible()
  await expect(canvas.queryByText(copy.sampleLabel)).toBeNull()
}

export const SlowWorkIsCoveredAndGivesTheFocusBack: Story = {
  play: changeFlight,
}

export const FastAnswerNeverShowsTheCover: Story = {
  render: showPreview,
  play: answerFast,
}
