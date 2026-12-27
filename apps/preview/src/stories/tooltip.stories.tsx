import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'base-native/tooltip'
import { StyleSheet, Text } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/tooltip.json'

interface TooltipStoryProps {
  defaultOpen: boolean
}

const triggerBorderWidth = 1

const looks = StyleSheet.create({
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
        <TooltipTrigger style={looks.trigger}>
          <Text style={looks.triggerLabel}>{copy.trigger}</Text>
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
