import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet } from 'react-native'
import { AspectRatio } from 'touchmade/aspect-ratio'
import { design } from 'touchmade/design'

const frameWidth = 240

const styles = StyleSheet.create({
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
    style: styles.frame,
  },
} satisfies Meta<typeof AspectRatio>

export default meta

type Story = StoryObj<typeof meta>

export const Wide: Story = {}
