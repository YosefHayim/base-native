import { design } from 'base-native/design'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'base-native/item'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/item.json'

import { FittedSample } from './sample-frame'

export function ItemSample() {
  return (
    <FittedSample sampleHeight={itemSampleHeight} sampleWidth={itemSampleWidth}>
      <View style={looks.page}>
        <Item entrance="none" variant="outline">
          <ItemMedia variant="icon">
            <Text style={looks.words}>{copy.mediaMark}</Text>
          </ItemMedia>

          <ItemContent>
            <ItemTitle>{copy.rowTitle}</ItemTitle>
            <ItemDescription>{shortDescription}</ItemDescription>
          </ItemContent>

          <ItemActions>
            <Text style={looks.words}>{copy.actionLabel}</Text>
          </ItemActions>
        </Item>
      </View>
    </FittedSample>
  )
}

const shortDescription = 'Updated today.'
const itemSampleWidth = 280
const itemSampleHeight = 120

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
  words: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
