import type { Meta, StoryObj } from '@storybook/react-native'
import { Separator, type SeparatorOrientation } from 'base-native/separator'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/separator.json'

interface SeparatorStoryProps {
  label: string
  orientation: SeparatorOrientation
}

function SeparatorStory({ label, orientation }: SeparatorStoryProps) {
  const isVertical = orientation == 'vertical'

  if (isVertical) {
    return (
      <View style={looks.row}>
        <Text style={looks.label}>{label}</Text>
        <Separator orientation={orientation} />
      </View>
    )
  }

  return (
    <View style={looks.row}>
      <Text style={looks.label}>{label}</Text>
      <View style={looks.line}>
        <Separator orientation={orientation} />
      </View>
    </View>
  )
}

const storyWidth = 240

const looks = StyleSheet.create({
  row: {
    width: storyWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  line: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

const meta = {
  title: 'Separator',
  component: SeparatorStory,
  args: {
    label: copy.horizontal,
    orientation: 'horizontal',
  },
} satisfies Meta<typeof SeparatorStory>

export default meta

type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}

export const Vertical: Story = {
  args: {
    label: copy.vertical,
    orientation: 'vertical',
  },
}
