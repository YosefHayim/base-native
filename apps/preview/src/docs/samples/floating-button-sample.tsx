import { FloatingButton } from 'base-native/floating-button'
import { theme } from 'base-native/theme'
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
    gap: theme.captionGap,
    padding: theme.buttonPaddingHorizontal,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
  },
  heading: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  summary: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
