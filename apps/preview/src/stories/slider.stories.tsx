import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import { Slider } from 'base-native/slider'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/slider.json'

const storyWidth = 240
const storyThumb = 40

const looks = StyleSheet.create({
  sample: {
    width: storyWidth,
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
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
      <Slider
        label={copy.volumeName}
        onValueChange={handleSliderChange}
        value={thumbs}
      />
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

export const Forty: Story = {}

function PriceRange() {
  return (
    <View style={looks.sample}>
      <Slider
        defaultValue={[20, 70]}
        describeValue={function sayEuros(euros) {
          return `€ ${euros}`
        }}
        label={copy.rangeLabels}
      />
      <Slider defaultValue={[60]} disabled label={copy.volumeName} />
    </View>
  )
}

// The thumb is drawn anew once the track is measured.
async function waitUntilMeasured() {
  await new Promise(function waitForLayout(resolve) {
    setTimeout(resolve, 100)
  })
}

async function moveTheLowestPrice({ canvas, userEvent }: PlayStep) {
  await waitUntilMeasured()

  const lowest = canvas.getByRole('slider', { name: 'Lowest price' })
  const highest = canvas.getByRole('slider', { name: 'Highest price' })
  const volume = canvas.getByRole('slider', { name: 'Volume' })

  await userEvent.tab()
  await expect(lowest).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}')

  await expect(lowest).toHaveFocus()
  await expect(lowest).toHaveAttribute('aria-valuenow', '22')
  await expect(lowest).toHaveAttribute('aria-valuetext', '€ 22')
  await expect(highest).toHaveAttribute('aria-valuenow', '70')

  await userEvent.tab()
  await expect(highest).toHaveFocus()
  await userEvent.keyboard('{End}')
  await expect(highest).toHaveAttribute('aria-valuenow', '100')

  await userEvent.tab()
  await expect(volume).not.toHaveFocus()
  await expect(volume).toHaveAttribute('aria-valuenow', '60')
}

export const NamedAndMovedByKeys: Story = {
  render: PriceRange,
  play: moveTheLowestPrice,
}
