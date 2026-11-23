import type { Meta, StoryObj } from '@storybook/react-native'
import { Skeleton } from 'base-native/skeleton'
import { StyleSheet } from 'react-native'

const PLACEHOLDER_WIDTH = 240
const shortBarHeight = 16
const tallBlockHeight = 80

const looks = StyleSheet.create({
  shortBar: {
    height: shortBarHeight,
    width: PLACEHOLDER_WIDTH,
  },
  tallBlock: {
    height: tallBlockHeight,
    width: PLACEHOLDER_WIDTH,
  },
})

const meta = {
  title: 'Skeleton',
  component: Skeleton,
  args: {
    style: looks.shortBar,
  },
} satisfies Meta<typeof Skeleton>

export default meta

type Story = StoryObj<typeof meta>

export const ShortBar: Story = {}

export const TallBlock: Story = {
  args: {
    style: looks.tallBlock,
  },
}
