import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'base-native/tooltip'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/tooltip.json'

interface TooltipStoryProps {
  defaultOpen: boolean
}

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.captionGap,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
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

export const Closed: Story = {}

export const Open: Story = {
  args: {
    defaultOpen: true,
  },
}
