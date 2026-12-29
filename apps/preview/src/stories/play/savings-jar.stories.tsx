import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/savings-jar.json'
import { SavingsJarExamples } from '@/examples/play/savings-jar-examples'
import { SavingsJarShowcase } from '@/examples/play/savings-jar-showcase'

const meta = {
  title: 'Savings jar',
  component: SavingsJarShowcase,
} satisfies Meta<typeof SavingsJarShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function saveUpToTheGoal({ canvas, userEvent }: PlayStep) {
  const jar = canvas.getByRole('progressbar', { name: copy.showcaseLabel })

  await expect(jar).toHaveAttribute('aria-valuetext', '€1,240 / €2,000')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAddSmall }),
  )
  await expect(jar).toHaveAttribute('aria-valuenow', '1260')

  const addLarge = canvas.getByRole('button', { name: copy.showcaseAddLarge })

  await userEvent.click(addLarge)
  await userEvent.click(addLarge)
  await userEvent.click(addLarge)
  await userEvent.click(addLarge)

  await expect(jar).toHaveAttribute('aria-valuetext', '€2,000 / €2,000')
  await expect(canvas.getByText(copy.showcaseDone)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )
  await expect(jar).toHaveAttribute('aria-valuenow', '1240')
}

async function takeOutAndOverfill({ canvas, userEvent }: PlayStep) {
  const jar = canvas.getByRole('progressbar', { name: copy.bothWaysLabel })
  const putIn = canvas.getByRole('button', { name: copy.putIn })

  await userEvent.click(canvas.getByRole('button', { name: copy.takeOut }))
  await expect(jar).toHaveAttribute('aria-valuenow', '200')

  await userEvent.click(putIn)
  await userEvent.click(putIn)
  await userEvent.click(putIn)
  await userEvent.click(putIn)

  await expect(jar).toHaveAttribute('aria-valuenow', '500')
  await expect(jar).toHaveAttribute('aria-valuetext', '600 / 500')
}

function showPreview() {
  return <SavingsJarExamples />
}

export const SavedUpToTheGoal: Story = {
  play: saveUpToTheGoal,
}

export const MoreThanTheGoal: Story = {
  render: showPreview,
  play: takeOutAndOverfill,
}
