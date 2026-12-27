import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import {
  Marker,
  MarkerContent,
  MarkerIcon,
  type MarkerVariant,
} from 'base-native/marker'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/marker.json'

interface MarkerStoryProps {
  label: string
  variant?: MarkerVariant
}

function MarkerStory({ label, variant = 'default' }: MarkerStoryProps) {
  const isDefault = variant == 'default'

  if (isDefault) {
    return (
      <View style={looks.frame}>
        <Marker>
          <MarkerIcon>
            <View style={looks.iconDot} />
          </MarkerIcon>
          <MarkerContent>{label}</MarkerContent>
        </Marker>
      </View>
    )
  }

  return (
    <View style={looks.frame}>
      <Marker variant={variant}>
        <MarkerContent>{label}</MarkerContent>
      </Marker>
    </View>
  )
}

const storyWidth = 240

const looks = StyleSheet.create({
  frame: {
    width: storyWidth,
  },
  iconDot: {
    width: design.switchThumbSmall,
    height: design.switchThumbSmall,
    borderRadius: design.radiusMedium,
    backgroundColor: design.mutedForeground,
  },
})

const meta = {
  title: 'Marker',
  component: MarkerStory,
  args: {
    label: copy.defaultLabel,
  },
} satisfies Meta<typeof MarkerStory>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Separator: Story = {
  args: {
    label: copy.separatorLabel,
    variant: 'separator',
  },
}

export const Border: Story = {
  args: {
    label: copy.borderLabel,
    variant: 'border',
  },
}
