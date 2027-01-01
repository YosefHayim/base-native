import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Marker,
  MarkerContent,
  MarkerIcon,
  type MarkerVariant,
} from 'touchmade/marker'

import copy from '@/copy/marker.json'

interface MarkerStoryProps {
  label: string
  variant?: MarkerVariant
}

function MarkerStory({ label, variant = 'default' }: MarkerStoryProps) {
  const isDefault = variant == 'default'

  if (isDefault) {
    return (
      <View style={styles.frame}>
        <Marker>
          <MarkerIcon>
            <View style={styles.iconDot} />
          </MarkerIcon>
          <MarkerContent>{label}</MarkerContent>
        </Marker>
      </View>
    )
  }

  return (
    <View style={styles.frame}>
      <Marker variant={variant}>
        <MarkerContent>{label}</MarkerContent>
      </Marker>
    </View>
  )
}

const storyWidth = 240

const styles = StyleSheet.create({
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
