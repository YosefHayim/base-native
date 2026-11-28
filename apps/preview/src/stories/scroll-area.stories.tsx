import type { Meta, StoryObj } from '@storybook/react-native'
import { ScrollBar } from 'base-native/scroll-area'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/scroll-area.json'
import { ScrollAreaPreview } from '@/pages/scroll-area-preview'

const barSlotHeight = 176
const barSlotWidth = 240

const looks = StyleSheet.create({
  verticalSlot: {
    flexDirection: 'row',
    alignItems: 'stretch',
    alignSelf: 'flex-start',
    height: barSlotHeight,
  },
  horizontalSlot: {
    width: barSlotWidth,
    alignItems: 'stretch',
  },
})

function showVerticalBar() {
  return (
    <View style={looks.verticalSlot}>
      <ScrollBar orientation="vertical" />
    </View>
  )
}

function showHorizontalBar() {
  return (
    <View style={looks.horizontalSlot}>
      <ScrollBar orientation="horizontal" />
    </View>
  )
}

const meta = {
  title: 'Scroll area',
  component: ScrollAreaPreview,
} satisfies Meta<typeof ScrollAreaPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheScrollableLines({ canvas }: PlayStep) {
  const firstLine = copy.lines[0]

  if (firstLine == null) {
    throw new Error('first line missing')
  }

  await expect(canvas.getByText(copy.frameTitle)).toBeVisible()
  await expect(canvas.getByText(firstLine)).toBeVisible()
}

export const Scrolling: Story = {
  play: showTheScrollableLines,
}

export const Vertical: Story = {
  render: showVerticalBar,
}

export const Horizontal: Story = {
  render: showHorizontalBar,
}
