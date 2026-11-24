import type { Meta, StoryObj } from '@storybook/react-native'
import {
  HoverCard,
  type HoverCardAlign,
  HoverCardContent,
  type HoverCardSide,
  HoverCardTrigger,
} from 'base-native/hover-card'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/hover-card.json'

interface HoverCardStoryProps {
  align: HoverCardAlign
  defaultOpen: boolean
  side: HoverCardSide
}

function HoverCardStory({ align, defaultOpen, side }: HoverCardStoryProps) {
  return (
    <HoverCard defaultOpen={defaultOpen}>
      <HoverCardTrigger>
        <Text style={looks.name}>{copy.name}</Text>
      </HoverCardTrigger>

      <HoverCardContent align={align} side={side}>
        <View style={looks.lines}>
          <Text style={looks.firstLine}>{copy.firstLine}</Text>
          <Text style={looks.secondLine}>{copy.secondLine}</Text>
        </View>
      </HoverCardContent>
    </HoverCard>
  )
}

const meta = {
  title: 'Hover card',
  component: HoverCardStory,
  args: {
    align: 'center',
    defaultOpen: false,
    side: 'bottom',
  },
} satisfies Meta<typeof HoverCardStory>

export default meta

type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = {
  args: {
    defaultOpen: true,
  },
}

export const Top: Story = {
  args: {
    defaultOpen: true,
    side: 'top',
  },
}

const looks = StyleSheet.create({
  name: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  lines: {
    gap: theme.captionGap,
  },
  firstLine: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  secondLine: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
