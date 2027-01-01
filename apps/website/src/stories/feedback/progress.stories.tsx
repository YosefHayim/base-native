import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { Progress } from 'touchmade/progress'

import copy from '@/copy/progress.json'

const storyWidth = 240
const storyAmount = 40

const styles = StyleSheet.create({
  sample: {
    width: storyWidth,
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

function ProgressStory() {
  return (
    <View style={styles.sample}>
      <Text style={styles.caption}>{copy.caption}</Text>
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

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

export const Forty: Story = {}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <ProgressStory />
      </DirectionProvider>
    )
  },
  play: async function fillsFromTheRight({ canvas }: PlayStep) {
    const track = canvas.getByRole('progressbar')

    await waitFor(function checkFilledSide() {
      const fill = track.firstElementChild?.getBoundingClientRect()
      const { left, right, width } = track.getBoundingClientRect()

      expect(fill?.left).toBeCloseTo(left + width * 0.6, 0)
      expect(fill?.right).toBeGreaterThan(right)
    })
  },
}
