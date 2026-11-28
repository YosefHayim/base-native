import { render } from '@testing-library/react-native'
import { StyleSheet, Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from './item'

async function rendersTheItemCopy() {
  const view = await render(
    <ItemGroup>
      <Item entrance="none" variant="outline">
        <ItemMedia variant="icon">{null}</ItemMedia>
        <ItemContent>
          <ItemTitle>Inbox</ItemTitle>
          <ItemDescription>12 messages</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Text>Open</Text>
        </ItemActions>
      </Item>
      <ItemSeparator />
    </ItemGroup>,
  )

  expect(view.getByText('Inbox')).toBeTruthy()
  expect(view.getByText('12 messages')).toBeTruthy()
  expect(view.getByText('Open')).toBeTruthy()
}

async function appliesTheOutlineVariant() {
  const view = await render(
    <Item entrance="none" variant="outline">
      <ItemTitle>Inbox</ItemTitle>
    </Item>,
  )
  const row = view.container.queryAll(isView).find(function hasBorder(node) {
    return StyleSheet.flatten(node.props['style']).borderWidth == 1
  })

  expect(row).toBeTruthy()
}

describe('Item', function describeItem() {
  test('renders the item copy', rendersTheItemCopy)
  test('applies the outline variant', appliesTheOutlineVariant)
})

function isView(instance: { type: string }) {
  return instance.type == 'View'
}
