import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { ProfileHeader } from 'touchmade/profile-header'

import copy from '@/copy/profile-header.json'
import { ProfileHeaderShowcase } from '@/pages/profile-header-showcase'

const meta = {
  title: 'Profile header',
  component: ProfileHeaderShowcase,
} satisfies Meta<typeof ProfileHeaderShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const STATE = { new: 'New, step 1 of 4', baking: 'Baking, step 2 of 4' }

async function bakeAndHandOver({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByRole('button', { name: STATE.new })).toBeVisible()

  for (const label of ['Start baking', 'Mark as ready', 'Hand over']) {
    await userEvent.click(canvas.getByRole('button', { name: label }))
    await readTheNewButton()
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

const ORDER_STATES = [
  { id: 'new', label: 'New', nextLabel: 'Start baking' },
  { id: 'baking', label: 'Baking', nextLabel: 'Mark as ready' },
  { id: 'ready', label: 'Ready' },
]

// The bakery's server is gone the first time.
function OrderOnSlowServer() {
  const [callCount, setCallCount] = useState(0)

  async function tellTheBakery() {
    setCallCount(callCount + 1)

    await new Promise(function answerLater(resolve) {
      setTimeout(resolve, 300)
    })

    if (callCount == 0) {
      throw new Error('The bakery did not answer')
    }
  }

  return (
    <View>
      <ProfileHeader
        defaultValue="new"
        onValueChange={tellTheBakery}
        states={ORDER_STATES}
        title="Maya Stein"
      />
      <Text>{`Calls: ${callCount}`}</Text>
    </View>
  )
}

async function pressTwice({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Start baking' }))
  // The second press lands on the button that has just come to the same place.
  await userEvent.click(canvas.getByRole('button', { name: 'Mark as ready' }))
  await expect(canvas.getByRole('button', { name: STATE.baking })).toBeVisible()

  await readTheNewButton()
  await userEvent.click(canvas.getByRole('button', { name: 'Mark as ready' }))
  await expect(
    canvas.getByRole('button', { name: 'Ready, step 3 of 4' }),
  ).toBeVisible()
}

function readTheNewButton() {
  return new Promise(function continueLater(resolve) {
    setTimeout(resolve, 500)
  })
}

async function failAndTryAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.dblClick(canvas.getByRole('button', { name: 'Start baking' }))

  // Once on the screen, and once for a screen reader.
  const problems = await canvas.findAllByText('Not changed, please try again')
  await expect(problems[0]).toBeVisible()
  await expect(canvas.getByText('Calls: 1')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'New, step 1 of 3' }),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Start baking' }))
  await expect(
    await canvas.findByRole('button', { name: 'Baking, step 2 of 3' }),
  ).toBeVisible()
  await expect(canvas.queryByText('Not changed, please try again')).toBeNull()
}

export const TwoPressesMoveOneStep: Story = {
  play: pressTwice,
}

export const FailsAndTriesAgain: Story = {
  render: OrderOnSlowServer,
  play: failAndTryAgain,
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
