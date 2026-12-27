import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/card-header.json'
import { CardHeaderShowcase } from '@/pages/card-header-showcase'

const meta = {
  title: 'Card header',
  component: CardHeaderShowcase,
} satisfies Meta<typeof CardHeaderShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const STATE = { new: 'New, step 1 of 4', baking: 'Baking, step 2 of 4' }

async function bakeAndHandOver({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByRole('button', { name: STATE.new })).toBeVisible()

  for (const label of ['Start baking', 'Mark as ready', 'Hand over']) {
    await userEvent.click(canvas.getByRole('button', { name: label }))
  }

  await expect(
    canvas.getByRole('button', { name: 'Collected, step 4 of 4' }),
  ).toBeVisible()

  await waitFor(function nothingIsLeftToDo() {
    expect(canvas.queryByRole('button', { name: 'Hand over' })).toBeNull()
  })
}

async function goBackOneStep({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Start baking' }))
  await userEvent.click(canvas.getByRole('button', { name: STATE.baking }))

  const newState = await screen.findByRole('menuitemradio', {
    name: 'New Waits for the bakery',
  })

  await userEvent.click(newState)
  await expect(canvas.getByRole('button', { name: STATE.new })).toBeVisible()
}

async function printTheSlip({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: STATE.new }))
  await userEvent.click(
    await screen.findByRole('menuitem', { name: copy.print }),
  )
  await expect(await canvas.findByText(copy.printNote)).toBeVisible()
}

export const FromNewToCollected: Story = {
  play: bakeAndHandOver,
}

export const OneStepBack: Story = {
  play: goBackOneStep,
}

export const PrintingTheSlip: Story = {
  play: printTheSlip,
}
