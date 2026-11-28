import type { Meta, StoryObj } from '@storybook/react-native'
import { Skeleton } from 'base-native/skeleton'
import { StyleSheet } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/skeleton.json'

const looks = StyleSheet.create({
  shortBar: {
    height: 16,
    width: 240,
  },
  tallBlock: {
    height: 80,
    width: 240,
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
