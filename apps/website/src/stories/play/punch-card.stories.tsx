import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/punch-card.json'
import { PunchCardExamples } from '@/examples/play/punch-card-examples'
import { PunchCardShowcase } from '@/examples/play/punch-card-showcase'

const meta = {
  title: 'Punch card',
  component: PunchCardShowcase,
} satisfies Meta<typeof PunchCardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function punchesUntilTheCardIsFull({ canvas, userEvent }: PlayStep) {
  const card = canvas.getByRole('button', {
    name: 'Café Lapa, Free coffee, 6 of 10 punched, 4 to go',
  })

  await userEvent.click(card)
  await expect(canvas.getByText('3 to go')).toBeVisible()

  card.focus()
  await userEvent.keyboard('{Enter}{Enter}{Enter}')
  await expect(canvas.getByText('Card full')).toBeVisible()

  await userEvent.keyboard('{Enter}')
  await expect(card).toHaveAccessibleName(
    'Café Lapa, Free coffee, 10 of 10 punched, Card full',
  )

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseNew }))
  await expect(canvas.getByText('10 to go')).toBeVisible()
}

async function isPunchedByTheTill({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('img', {
      name: 'Padaria Rosa, Free loaf, 3 of 9 punched, 6 to go',
    }),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.scanBuy }))

  await expect(
    canvas.getByRole('img', {
      name: 'Padaria Rosa, Free loaf, 6 of 9 punched, 3 to go',
    }),
  ).toBeVisible()
}

function showPreview() {
  return <PunchCardExamples />
}

export const UntilTheCardIsFull: Story = {
  play: punchesUntilTheCardIsFull,
}

export const PunchedByTheTill: Story = {
  render: showPreview,
  play: isPunchedByTheTill,
}
