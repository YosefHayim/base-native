import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'touchmade/tooltip'

import copy from '@/copy/tooltip.json'

interface TooltipStoryProps {
  defaultOpen: boolean
}

const triggerBorderWidth = 1

const styles = StyleSheet.create({
  trigger: {
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: design.buttonPaddingSmall,
    paddingVertical: design.captionGap,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})

function TooltipStory({ defaultOpen }: TooltipStoryProps) {
  return (
    <TooltipProvider>
      <Tooltip defaultOpen={defaultOpen}>
        <TooltipTrigger style={styles.trigger}>
          <Text style={styles.triggerLabel}>{copy.trigger}</Text>
        </TooltipTrigger>

        <TooltipContent>{copy.tip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

const meta = {
  title: 'Tooltip',
  component: TooltipStory,
  args: {
    defaultOpen: false,
  },
} satisfies Meta<typeof TooltipStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheTip({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await waitFor(async function showTheFadedInTip() {
    await expect(screen.getByText(copy.tip)).toBeVisible()
  })
}

export const Closed: Story = {
  play: showTheTip,
}

export const Open: Story = {
  args: {
    defaultOpen: true,
  },
}

function showAroundAButton() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button label={copy.trigger} />
        </TooltipTrigger>

        <TooltipContent>{copy.tip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// The button is the only button, so there is one stop for the Tab key.
async function reachTheButtonByTab({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getAllByRole('button')).toHaveLength(1)

  await userEvent.tab()

  await expect(canvas.getByRole('button', { name: copy.trigger })).toHaveFocus()

  await waitFor(async function showTheFadedInTip() {
    await expect(screen.getByText(copy.tip)).toBeVisible()
  })
}

export const AroundAButton: Story = {
  render: showAroundAButton,
  play: reachTheButtonByTab,
}

function CountingButtonStory() {
  const [pressCount, setPressCount] = useState(0)

  function countPress() {
    setPressCount(pressCount + 1)
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button label={copy.trigger} onPress={countPress} />
        </TooltipTrigger>

        <TooltipContent>{copy.tip}</TooltipContent>
      </Tooltip>

      <Text>{`Pressed ${pressCount}`}</Text>
    </TooltipProvider>
  )
}

function showCountingButton() {
  return <CountingButtonStory />
}

// Somebody who holds a button reads its hint. The button is not pressed then.
async function holdAndLetGo({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.pointer({ keys: '[MouseLeft>]', target: button })
  await new Promise(function waitLongerThanALongPress(resolve) {
    setTimeout(resolve, 800)
  })
  await userEvent.pointer({ keys: '[/MouseLeft]', target: button })

  await expect(canvas.getByText('Pressed 0')).toBeVisible()

  await userEvent.click(button)

  await expect(canvas.getByText('Pressed 1')).toBeVisible()
}

export const HoldingDoesNotPress: Story = {
  render: showCountingButton,
  play: holdAndLetGo,
}
