import type { Meta, StoryObj } from '@storybook/react-native'
import { Slider } from 'base-native/slider'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'

const storyWidth = 240
const storyThumb = 40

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

function createStartingThumbs(): readonly number[] {
  return [storyThumb]
}

function readThumbCaption(thumbs: readonly number[]) {
  const thumb = thumbs[0]
  const isMissing = thumb == null

  if (isMissing) {
    return '0'
  }

  return String(thumb)
}

function SliderStory() {
  const [thumbs, setThumbs] = useState(createStartingThumbs)

  function handleSliderChange(nextThumbs: readonly number[]) {
    setThumbs(nextThumbs)
  }

  const caption = readThumbCaption(thumbs)

  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>
      <Slider onValueChange={handleSliderChange} value={thumbs} />
    </View>
  )
}

const meta = {
  title: 'Slider',
  component: SliderStory,
} satisfies Meta<typeof SliderStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheStartingThumb({ canvas }: PlayStep) {
  await expect(canvas.getByText(String(storyThumb))).toBeVisible()
  await expect(canvas.getByRole('slider')).toBeVisible()
}

export const Forty: Story = {
  play: showTheStartingThumb,
}
