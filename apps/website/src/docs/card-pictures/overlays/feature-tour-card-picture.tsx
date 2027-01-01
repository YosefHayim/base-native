import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/feature-tour.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import {
  StillCard,
  StillNote,
  StillTitle,
} from '@/docs/card-pictures/still-parts'

export function FeatureTourCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <View style={styles.tour}>
        <View style={styles.part}>
          <Button entrance="none" label={copy.showcase.create} size="sm" />
        </View>

        <StillCard>
          <StillTitle>{copy.showcase.steps.create.title}</StillTitle>
          <StillNote>{copy.showcase.steps.create.text}</StillNote>
        </StillCard>
      </View>
    </FittedCardPicture>
  )
}

const cardPictureWidth = 280
const cardPictureHeight = 190

const styles = StyleSheet.create({
  tour: {
    alignItems: 'center',
    gap: 14,
  },
  part: {
    padding: 6,
    borderRadius: design.radiusLarge,
    borderCurve: 'continuous',
    boxShadow: `0 0 0 2px ${design.ring}`,
  },
})
