import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { Toaster, type ToastPosition, toast } from 'base-native/sonner'
import { StyleSheet, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/sonner.json'
import { SonnerActionPreview, SonnerPreview } from '@/pages/sonner-preview'
import { dragSlowly, waitMilliseconds } from '@/stories/drag'

interface SonnerStoryProps {
  position: ToastPosition
}

function SonnerStory({ position }: SonnerStoryProps) {
  return <SonnerPreview position={position} />
}

const meta = {
  title: 'Sonner',
  component: SonnerStory,
  args: {
    position: 'bottom-right',
  },
} satisfies Meta<typeof SonnerStory>

export default meta

type Story = StoryObj<typeof meta>

export const BottomRight: Story = {}

export const BottomCenter: Story = {
  args: {
    position: 'bottom-center',
  },
}

export const BottomLeft: Story = {
  args: {
    position: 'bottom-left',
  },
}

export const TopRight: Story = {
  args: {
    position: 'top-right',
  },
}

export const TopCenter: Story = {
  args: {
    position: 'top-center',
  },
}

export const TopLeft: Story = {
  args: {
    position: 'top-left',
  },
}

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressTheAction({ userEvent }: PlayStep) {
  async function showTheAction() {
    const actionButton = screen.getByRole('button', { name: copy.actionLabel })

    await expect(actionButton).toBeVisible()
  }

  await waitFor(showTheAction)

  const actionButton = screen.getByRole('button', { name: copy.actionLabel })

  await userEvent.click(actionButton)

  async function showTheConfirmation() {
    const confirmation = screen.getByText(copy.confirmedLine)

    await expect(confirmation).toBeVisible()
  }

  await waitFor(showTheConfirmation)
}

function SonnerWithActionStory() {
  return <SonnerActionPreview />
}

export const SonnerWithAction: Story = {
  render: SonnerWithActionStory,
  play: pressTheAction,
}

const STAY_MILLISECONDS = 600
const SWIPED_MESSAGE = 'Rota published'

function SwipeStory() {
  function handleShowPress() {
    toast(SWIPED_MESSAGE)
  }

  return (
    <View style={looks.stage}>
      <Button entrance="none" label="Show" onPress={handleShowPress} />
      <Toaster />
    </View>
  )
}

function ShortStayStory() {
  function handleShowPress() {
    toast(SWIPED_MESSAGE)
  }

  return (
    <View style={looks.stage}>
      <Button entrance="none" label="Show" onPress={handleShowPress} />
      <Toaster duration={STAY_MILLISECONDS} />
    </View>
  )
}

const looks = StyleSheet.create({
  stage: {
    width: 360,
    height: 300,
  },
})

async function swipeShortThenFar({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))

  const plate = await canvas.findByRole('alert')
  const restingLeft = plate.getBoundingClientRect().left

  await dragSlowly(plate, 40)

  await expect(canvas.getByText(SWIPED_MESSAGE)).toBeVisible()

  await waitFor(async function isBackInPlace() {
    await expect(plate.getBoundingClientRect().left).toBeCloseTo(restingLeft, 0)
  })

  await dragSlowly(plate, 100)

  await waitFor(async function isGone() {
    await expect(canvas.queryByText(SWIPED_MESSAGE)).toBeNull()
  })
}

async function holdTheMouseOverIt({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show' }))

  const plate = await canvas.findByRole('alert')

  await userEvent.hover(plate)
  await waitMilliseconds(STAY_MILLISECONDS * 2)
  await expect(canvas.getByText(SWIPED_MESSAGE)).toBeVisible()

  await userEvent.unhover(plate)

  await waitFor(async function isGone() {
    await expect(canvas.queryByText(SWIPED_MESSAGE)).toBeNull()
  })
}

export const FarSwipeDismissesAndShortOneSpringsBack: Story = {
  render: SwipeStory,
  play: swipeShortThenFar,
}

export const TimeWaitsUnderTheMouse: Story = {
  render: ShortStayStory,
  play: holdTheMouseOverIt,
}
