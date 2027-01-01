import { StyleSheet, View } from 'react-native'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
} from 'touchmade/action-sheet'
import { design } from 'touchmade/design'

import copy from '@/copy/action-sheet.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function ActionSheetCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={actionSheetCardPictureHeight}
      cardPictureWidth={actionSheetCardPictureWidth}
    >
      <ActionSheet entrance="none">
        <View style={styles.sheet}>
          <ActionSheetGroup>
            <ActionSheetChoice label={copy.share} />
            <ActionSheetChoice label={copy.remove} variant="destructive" />
          </ActionSheetGroup>
          <ActionSheetCancel label={copy.cancel} />
        </View>
      </ActionSheet>
    </FittedCardPicture>
  )
}

const actionSheetCardPictureWidth = 224
const actionSheetCardPictureHeight = 180

const styles = StyleSheet.create({
  sheet: {
    height: actionSheetCardPictureHeight,
    justifyContent: 'flex-end',
    gap: design.actionGap,
    padding: design.actionGap,
    borderRadius: design.radiusLarge,
    backgroundColor: design.secondary,
  },
})
