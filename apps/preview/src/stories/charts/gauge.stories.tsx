import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/gauge.json'
import { GaugeExamples } from '@/examples/charts/gauge-examples'
import { GaugeShowcase } from '@/examples/charts/gauge-showcase'

const meta = {
  title: 'Gauge',
  component: GaugeExamples,
} satisfies Meta<typeof GaugeExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShowcaseStory() {
  return <GaugeShowcase />
}

async function openTheWindow({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('meter', { name: copy.sampleLabel })

  await expect(dial).toHaveAttribute('aria-valuenow', '1340')
  await expect(dial).toHaveAttribute(
    'aria-valuetext',
    '1,340, Stale, Outside 420',
  )

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseOpen }))

  await expect(dial).toHaveAttribute('aria-valuenow', '610')
  await expect(dial).toHaveAttribute(
    'aria-valuetext',
    '610, Fresh, Outside 420',
  )
}

async function readSmallOnes({ canvas }: PlayStep) {
  const mailbox = canvas.getByRole('meter', { name: 'Mailbox' })

  // The small one shows no area, so it has to be said.
  await expect(mailbox).toHaveAttribute('aria-valuetext', '9%, Empty soon')
}

export const Examples: Story = { play: readSmallOnes }

export const TheAreaFollowsTheValue: Story = {
  render: ShowcaseStory,
  play: openTheWindow,
}
