import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'touchmade/item'

import copy from '@/copy/item.json'

function ItemStory() {
  return (
    <Item style={styles.row} variant="outline">
      <ItemMedia variant="icon">
        <Text style={styles.label}>{copy.mediaMark}</Text>
      </ItemMedia>

      <ItemContent>
        <ItemTitle>{copy.rowTitle}</ItemTitle>
        <ItemDescription>{copy.rowDescription}</ItemDescription>
      </ItemContent>

      <ItemActions>
        <Text style={styles.label}>{copy.actionLabel}</Text>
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

const styles = StyleSheet.create({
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
