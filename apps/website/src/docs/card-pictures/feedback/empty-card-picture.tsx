import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'touchmade/empty'
import { PlusMark } from 'touchmade/marks'

import copy from '@/copy/empty.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function EmptyCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={emptyCardPictureHeight}
      cardPictureWidth={emptyCardPictureWidth}
    >
      <View style={styles.page}>
        <Empty entrance="none">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PlusMark color={design.foreground} />
            </EmptyMedia>
            <EmptyTitle>{shortTitle}</EmptyTitle>
            <EmptyDescription>{shortDescription}</EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <Button entrance="none" label={copy.featuredAction} />
          </EmptyContent>
        </Empty>
      </View>
    </FittedCardPicture>
  )
}

const shortTitle = 'No files yet'
const shortDescription = 'Add one to begin.'
const emptyCardPictureWidth = 260
const emptyCardPictureHeight = 228

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
