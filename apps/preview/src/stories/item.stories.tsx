import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'base-native/item'
import { StyleSheet, Text } from 'react-native'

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

export const Composed: Story = {}

const looks = StyleSheet.create({
  row: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
