import { StyleSheet, Text, View } from 'react-native'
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

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function ItemCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={itemCardPictureHeight}
      cardPictureWidth={itemCardPictureWidth}
    >
      <View style={styles.page}>
        <Item entrance="none" variant="outline">
          <ItemMedia variant="icon">
            <Text style={styles.words}>{copy.mediaMark}</Text>
          </ItemMedia>

          <ItemContent>
            <ItemTitle>{copy.rowTitle}</ItemTitle>
            <ItemDescription>{shortDescription}</ItemDescription>
          </ItemContent>

          <ItemActions>
            <Text style={styles.words}>{copy.actionLabel}</Text>
          </ItemActions>
        </Item>
      </View>
    </FittedCardPicture>
  )
}

const shortDescription = 'Updated today.'
const itemCardPictureWidth = 280
const itemCardPictureHeight = 120

const styles = StyleSheet.create({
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
