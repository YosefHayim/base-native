import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import { StillRow, StillTitle } from './still-parts'

export function BottomSheetSample() {
  return (
    <View style={looks.screen}>
      <View style={looks.sheet}>
        <View style={looks.handle} />
        <View style={looks.words}>
          <StillTitle>{title}</StillTitle>
          <StillRow isHighlighted label={firstCafe} />
          <StillRow label={secondCafe} />
        </View>
      </View>
    </View>
  )
}

const title = 'Cafés nearby'
const firstCafe = 'Café Saudade'
const secondCafe = 'Mesa Comum'
const screenHeight = 168
const borderWidth = 1
const handleWidth = 32
const handleHeight = 4

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    height: screenHeight,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.scrim,
  },
  sheet: {
    height: '78%',
    gap: theme.actionGap,
    paddingTop: theme.actionGap,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderTopWidth: borderWidth,
    borderTopStartRadius: theme.radiusExtraLarge,
    borderTopEndRadius: theme.radiusExtraLarge,
    borderColor: theme.border,
    backgroundColor: theme.background,
  },
  handle: {
    alignSelf: 'center',
    width: handleWidth,
    height: handleHeight,
    borderRadius: handleHeight,
    backgroundColor: theme.ring,
  },
  words: {
    gap: theme.captionGap,
  },
})
