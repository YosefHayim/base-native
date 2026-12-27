import { design } from 'base-native/design'
import { FloatingButton } from 'base-native/floating-button'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/floating-button.json'

import { FittedSample } from './sample-frame'

export function FloatingButtonSample() {
  return (
    <FittedSample sampleHeight={screenHeight} sampleWidth={screenWidth}>
      <View style={looks.screen}>
        <Text style={looks.heading}>Your order</Text>
        <Text style={looks.summary}>2 items, ready today</Text>
        <FloatingButton
          entrance="none"
          label={copy.continueLabel}
          secondaryLabel={copy.saveLabel}
        />
      </View>
    </FittedSample>
  )
}

// Wide enough for both labels in full, then scaled down into the card.
const screenWidth = 280
const screenHeight = 168

const looks = StyleSheet.create({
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
