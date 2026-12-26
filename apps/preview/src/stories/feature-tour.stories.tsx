import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/feature-tour.json'
import { FeatureTourShowcase } from '@/pages/feature-tour-showcase'

const meta = {
  title: 'Feature tour',
  component: FeatureTourShowcase,
} satisfies Meta<typeof FeatureTourShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const { steps } = copy.showcase

async function startTour({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText(copy.showcase.start))

  await waitFor(function seesFirstStep() {
    expect(screen.getByText(steps.create.title)).toBeVisible()
  })
}

function pressInTour({ userEvent }: PlayStep, name: string) {
  return userEvent.click(screen.getByRole('button', { name }))
}

async function walksThroughEveryStep(step: PlayStep) {
  await startTour(step)
  await expect(screen.getByText('1 of 4')).toBeVisible()
  await expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()

  await pressInTour(step, 'Next')
  await expect(screen.getByText(steps.totals.title)).toBeVisible()

  await pressInTour(step, 'Next')
  await pressInTour(step, 'Back')
  await expect(screen.getByText('2 of 4')).toBeVisible()

  await pressInTour(step, 'Next')
  await pressInTour(step, 'Next')
  await expect(screen.getByText(steps.remind.title)).toBeVisible()

  await pressInTour(step, 'Done')
  await expect(screen.queryByRole('dialog')).toBeNull()
}

async function movesFocusToTheCard(step: PlayStep) {
  await startTour(step)

  await waitFor(function hasFocusOnTheWords() {
    expect(document.activeElement).toHaveTextContent(steps.create.title)
  })
}

async function escapeSkipsAndStartsOver(step: PlayStep) {
  await startTour(step)
  await pressInTour(step, 'Next')
  await step.userEvent.keyboard('{Escape}')
  await expect(screen.queryByRole('dialog')).toBeNull()

  await step.userEvent.click(step.canvas.getByText(copy.showcase.again))
  await expect(screen.getByText('1 of 4')).toBeInTheDocument()
}

export const EveryStep: Story = {
  play: walksThroughEveryStep,
}

export const Focus: Story = {
  play: movesFocusToTheCard,
}

export const Escape: Story = {
  play: escapeSkipsAndStartsOver,
}
