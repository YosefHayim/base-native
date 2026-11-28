import type { Meta, StoryObj } from '@storybook/react-native'
import { Skeleton } from 'base-native/skeleton'
import { StyleSheet } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/skeleton.json'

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
    children: copy.placeholder,
    style: looks.shortBar,
  },
} satisfies Meta<typeof Skeleton>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showThePlaceholder({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.placeholder)).toBeVisible()
}

export const ShortBar: Story = {
  play: showThePlaceholder,
}

export const TallBlock: Story = {
  args: {
    style: looks.tallBlock,
  },
}
