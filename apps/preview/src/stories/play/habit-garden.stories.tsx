import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/habit-garden.json'
import { HabitGardenExamples } from '@/examples/play/habit-garden-examples'
import { HabitGardenShowcase } from '@/examples/play/habit-garden-showcase'

const meta = {
  title: 'Habit garden',
  component: HabitGardenShowcase,
} satisfies Meta<typeof HabitGardenShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function keepToday({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('img', { name: 'Read, 11 days, in bud' }),
  ).toBeVisible()

  const readToday = canvas.getByRole('checkbox', {
    name: 'Read today, 20 pages',
  })

  await userEvent.click(readToday)
  await expect(readToday).toBeChecked()
  await expect(
    canvas.getByRole('img', { name: 'Read, 12 days, in flower' }),
  ).toBeVisible()

  await userEvent.click(readToday)
  await expect(
    canvas.getByRole('img', { name: 'Read, 11 days, in bud' }),
  ).toBeVisible()
}

async function missAndCatchUp({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseNextDay }),
  )
  await expect(canvas.getByText('Friday 19 March')).toBeVisible()
  await expect(
    canvas.getByRole('img', { name: 'Swim, 6 days, in leaf, 2 days missed' }),
  ).toBeVisible()

  await userEvent.click(
    canvas.getByRole('checkbox', { name: 'Swim today, Before work' }),
  )
  await expect(
    canvas.getByRole('img', { name: 'Swim, 7 days, in leaf' }),
  ).toBeVisible()
}

async function pressPlants({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Walk, 0 days, a seed' }),
  )

  const sprout = canvas.getByRole('button', { name: 'Walk, 1 day, sprouting' })

  sprout.focus()
  await userEvent.keyboard('{Enter}')
  await expect(sprout).toHaveAccessibleName('Walk, 2 days, sprouting')
}

function showPreview() {
  return <HabitGardenExamples />
}

export const KeepingToday: Story = {
  play: keepToday,
}

export const MissedDayIsForgiven: Story = {
  play: missAndCatchUp,
}

export const PressedPlantGrows: Story = {
  render: showPreview,
  play: pressPlants,
}
