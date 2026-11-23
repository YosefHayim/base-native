import type { Meta, StoryObj } from '@storybook/react-native'
import { Progress } from 'base-native/progress'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/progress.json'

const storyWidth = 240
const storyAmount = 40

const looks = StyleSheet.create({
  sample: {
    width: storyWidth,
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function ProgressStory() {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{copy.caption}</Text>
      <Progress value={storyAmount} />
    </View>
  )
}

const meta = {
  title: 'Progress',
  component: ProgressStory,
} satisfies Meta<typeof ProgressStory>

export default meta

type Story = StoryObj<typeof meta>

export const Forty: Story = {}
