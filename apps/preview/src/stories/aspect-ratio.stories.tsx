import type { Meta, StoryObj } from '@storybook/react-native'
import { AspectRatio } from 'base-native/aspect-ratio'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/aspect-ratio.json'

const frameWidth = 240

const looks = StyleSheet.create({
  frame: {
    width: frameWidth,
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusMedium,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

const wideFrameRatio = 16 / 9

const meta = {
  title: 'Aspect ratio',
  component: AspectRatio,
  args: {
    ratio: wideFrameRatio,
    style: looks.frame,
  },
} satisfies Meta<typeof AspectRatio>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheWideFrame({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.wideName)).toBeVisible()
}

function showWideFrame() {
  return (
    <AspectRatio ratio={wideFrameRatio} style={looks.frame}>
      <Text style={looks.caption}>{copy.wideName}</Text>
    </AspectRatio>
  )
}

export const Wide: Story = {
  render: showWideFrame,
  play: showTheWideFrame,
}
