import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/dialog.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import {
  StillDialogCard,
  StillNote,
  StillTitle,
} from '@/docs/card-pictures/still-parts'

export function DialogCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <StillDialogCard>
        <View style={looks.heading}>
          <StillTitle>{copy.cardTitle}</StillTitle>
          <StillNote>{copy.close}</StillNote>
        </View>
        <StillNote>{copy.message}</StillNote>
        <View style={looks.actions}>
          <Button
            entrance="none"
            label={copy.cancel}
            size="sm"
            variant="outline"
          />
          <Button
            entrance="none"
            label={copy.save}
            size="sm"
            variant="primary"
          />
        </View>
      </StillDialogCard>
    </FittedCardPicture>
  )
}

const cardPictureWidth = 280
const cardPictureHeight = 184

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: design.actionGap,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: design.actionGap,
  },
})
