import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/journey-line.json'
import { JourneyLineShowcase } from '@/pages/journey-line-showcase'

const meta = {
  title: 'Journey line',
  component: JourneyLineShowcase,
} satisfies Meta<typeof JourneyLineShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function expectSpoken({ canvas }: PlayStep, sentence: string) {
  const status = canvas.getByRole('progressbar', { name: copy.showcaseTitle })

  await expect(status).toHaveAttribute('aria-valuetext', sentence)
}

async function delayThenTravel(step: PlayStep) {
  const { canvas, userEvent } = step

  await expectSpoken(step, '1 of 5, next Aveiro, 14:52, on time')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseDelay }),
  )
  await expectSpoken(step, '1 of 5, next Aveiro, 15:04, 12 minutes late')
  await expect(canvas.getByText('14:52')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseNext }))
  await expectSpoken(step, '2 of 5, next Coimbra-B, 15:30, 12 minutes late')
}

async function travelToTheEnd(step: PlayStep) {
  const { canvas, userEvent } = step

  for (let presses = copy.showcaseStops.length - 2; presses > 0; presses -= 1) {
    await userEvent.click(
      canvas.getByRole('button', { name: copy.showcaseNext }),
    )
  }

  await expectSpoken(step, '5 of 5, arrived Lisboa Oriente, 16:54, on time')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseRestart }),
  )
  await expectSpoken(step, '1 of 5, next Aveiro, 14:52, on time')
}

export const Delayed: Story = {
  play: delayThenTravel,
}

export const Arrived: Story = {
  play: travelToTheEnd,
}
