import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { MoneyFlowExamples } from '@/examples/charts/money-flow-examples'
import { MoneyFlowShowcase } from '@/examples/charts/money-flow-showcase'

const meta = {
  title: 'Money flow',
  component: MoneyFlowShowcase,
} satisfies Meta<typeof MoneyFlowShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ExamplesStory() {
  return <MoneyFlowExamples />
}

async function readRent({ canvas, userEvent }: PlayStep) {
  const leftOver = canvas.getByRole('button', {
    name: 'Left over, $1,815, 30.8%, more in than out',
  })

  await expect(leftOver).toHaveAttribute('aria-pressed', 'true')

  await userEvent.click(
    canvas.getByRole('button', { name: 'Rent, $1,850, 31.4%, Money out' }),
  )

  await expect(leftOver).toHaveAttribute('aria-pressed', 'false')
  await expect(await canvas.findByText('31.4%')).toBeInTheDocument()
}

async function findWhatIsMissing({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('December'))

  await expect(
    await canvas.findByRole('button', {
      name: 'Missing, $1,055, 18.1%, more out than in',
    }),
  ).toHaveAttribute('aria-pressed', 'true')
}

export const PressACost: Story = {
  play: readRent,
}

export const MoreOutThanIn: Story = {
  play: findWhatIsMissing,
}

export const Examples: Story = {
  render: ExamplesStory,
}
