import type { Meta, StoryObj } from '@storybook/react-native'
import { AspectRatio } from 'base-native/aspect-ratio'
import { design } from 'base-native/design'
import { StyleSheet } from 'react-native'

const frameWidth = 240

const looks = StyleSheet.create({
  frame: {
    width: frameWidth,
    backgroundColor: design.secondary,
    borderRadius: design.radiusMedium,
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

export const Wide: Story = {}
