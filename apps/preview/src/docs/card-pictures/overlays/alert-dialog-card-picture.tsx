import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/alert-dialog.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import {
  StillAlertCard,
  StillNote,
  StillTitle,
} from '@/docs/card-pictures/still-parts'

export function AlertDialogCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <StillAlertCard>
        <StillTitle>{copy.dialogTitle}</StillTitle>
        <StillNote>{copy.dialogDescription}</StillNote>
        <View style={styles.actions}>
          <Button
            entrance="none"
            label={copy.cancel}
            size="sm"
            variant="outline"
          />
          <Button
            entrance="none"
            label={copy.action}
            size="sm"
            variant="destructive"
          />
        </View>
      </StillAlertCard>
    </FittedCardPicture>
  )
}

const cardPictureWidth = 280
const cardPictureHeight = 184

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: design.actionGap,
  },
})
