import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'base-native/item'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/item.json'

function ItemStory() {
  return (
    <Item style={looks.row} variant="outline">
      <ItemMedia variant="icon">
        <Text style={looks.label}>{copy.mediaMark}</Text>
      </ItemMedia>

      <ItemContent>
        <ItemTitle>{copy.rowTitle}</ItemTitle>
        <ItemDescription>{copy.rowDescription}</ItemDescription>
      </ItemContent>

      <ItemActions>
        <Text style={looks.label}>{copy.actionLabel}</Text>
      </ItemActions>
    </Item>
  )
}

const meta = {
  title: 'Item',
  component: ItemStory,
} satisfies Meta<typeof ItemStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheRow({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.rowTitle)).toBeVisible()
  await expect(canvas.getByText(copy.actionLabel)).toBeVisible()
}

export const Composed: Story = {
  play: showTheRow,
}

const looks = StyleSheet.create({
  row: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
