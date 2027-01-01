import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { ScrollBar } from 'touchmade/scroll-area'

import { ScrollAreaExamples } from '@/examples/layout/scroll-area-examples'

const barSlotHeight = 176
const barSlotWidth = 240

const styles = StyleSheet.create({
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
    <View style={styles.verticalSlot}>
      <ScrollBar orientation="vertical" />
    </View>
  )
}

function showHorizontalBar() {
  return (
    <View style={styles.horizontalSlot}>
      <ScrollBar orientation="horizontal" />
    </View>
  )
}

const meta = {
  title: 'Scroll area',
  component: ScrollAreaExamples,
} satisfies Meta<typeof ScrollAreaExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Scrolling: Story = {}

export const Vertical: Story = {
  render: showVerticalBar,
}

export const Horizontal: Story = {
  render: showHorizontalBar,
}
