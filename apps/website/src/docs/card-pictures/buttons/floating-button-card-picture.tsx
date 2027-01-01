import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { FloatingButton } from 'touchmade/floating-button'

import copy from '@/copy/floating-button.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function FloatingButtonCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={screenHeight}
      cardPictureWidth={screenWidth}
    >
      <View style={styles.screen}>
        <Text style={styles.heading}>Your order</Text>
        <Text style={styles.summary}>2 items, ready today</Text>
        <FloatingButton
          entrance="none"
          label={copy.continueLabel}
          secondaryLabel={copy.saveLabel}
        />
      </View>
    </FittedCardPicture>
  )
}

// Wide enough for both labels in full, then scaled down into the card.
const screenWidth = 280
const screenHeight = 168

const styles = StyleSheet.create({
  screen: {
    width: screenWidth,
    height: screenHeight,
    gap: design.captionGap,
    padding: design.buttonPaddingHorizontal,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
    backgroundColor: design.background,
  },
  heading: {
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '600',
  },
  summary: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
