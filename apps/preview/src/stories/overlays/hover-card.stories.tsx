import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'touchmade/hover-card'

import copy from '@/copy/hover-card.json'

interface HoverCardStoryProps {
  align: 'start' | 'center' | 'end'
  defaultOpen: boolean
  side: 'top' | 'bottom'
}

function HoverCardStory({ align, defaultOpen, side }: HoverCardStoryProps) {
  return (
    <HoverCard defaultOpen={defaultOpen}>
      <HoverCardTrigger>
        <Text style={styles.name}>{copy.name}</Text>
      </HoverCardTrigger>

      <HoverCardContent align={align} side={side}>
        <View style={styles.lines}>
          <Text style={styles.firstLine}>{copy.firstLine}</Text>
          <Text style={styles.secondLine}>{copy.secondLine}</Text>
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

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheCard({ canvas, userEvent }: PlayStep) {
  const name = canvas.getByText(copy.name)
  const cardOpenWaitMilliseconds = 1500

  await userEvent.hover(name)

  await waitFor(
    async function showTheCardLine() {
      await expect(screen.getByText(copy.firstLine)).toBeVisible()
    },
    { timeout: cardOpenWaitMilliseconds },
  )
}

export const Closed: Story = {
  play: showTheCard,
}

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

const styles = StyleSheet.create({
  name: {
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  lines: {
    gap: design.captionGap,
  },
  firstLine: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '600',
  },
  secondLine: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
