import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from 'base-native/popover'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import { expect, screen } from 'storybook/test'

import copy from '@/copy/popover.json'

interface PopoverStoryProps {
  defaultOpen: boolean
}

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

function PopoverStory({ defaultOpen }: PopoverStoryProps) {
  return (
    <Popover defaultOpen={defaultOpen}>
      <PopoverAnchor>
        <PopoverTrigger style={looks.trigger}>
          <Text style={looks.triggerLabel}>{copy.trigger}</Text>
        </PopoverTrigger>
      </PopoverAnchor>

      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>{copy.popoverTitle}</PopoverTitle>
          <PopoverDescription>{copy.popoverDescription}</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}

const meta = {
  title: 'Popover',
  component: PopoverStory,
  args: {
    defaultOpen: false,
  },
} satisfies Meta<typeof PopoverStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openTheCard({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await expect(screen.getByText(copy.popoverTitle)).toBeVisible()
}

export const Closed: Story = {
  play: openTheCard,
}

export const Open: Story = {
  args: {
    defaultOpen: true,
  },
}
