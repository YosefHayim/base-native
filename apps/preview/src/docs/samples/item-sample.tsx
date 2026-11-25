import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'base-native/item'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/item.json'

export function ItemSample() {
  return (
    <View style={looks.plate}>
      <Item entrance="none" variant="outline">
        <ItemMedia variant="icon">
          <Text style={looks.words}>{copy.mediaMark}</Text>
        </ItemMedia>

        <ItemContent>
          <ItemTitle>{copy.rowTitle}</ItemTitle>
          <ItemDescription>{copy.rowDescription}</ItemDescription>
        </ItemContent>

        <ItemActions>
          <Text style={looks.words}>{copy.actionLabel}</Text>
        </ItemActions>
      </Item>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  words: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
