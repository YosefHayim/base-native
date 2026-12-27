import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/sheet.json'

import { StillRow, StillTitle } from './still-parts'

export function SheetSample() {
  const [nearestCafe, nextCafe] = copy.showcase.places

  return (
    <View style={looks.screen}>
      <View style={looks.sheet}>
        <View style={looks.handle} />
        <View style={looks.words}>
          <StillTitle>{copy.showcase.sheetTitle}</StillTitle>
          <StillRow isHighlighted label={nearestCafe?.name ?? ''} />
          <StillRow label={nextCafe?.name ?? ''} />
        </View>
      </View>
    </View>
  )
}

const HANDLE_HEIGHT = 4

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    height: 168,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.scrim,
  },
  sheet: {
    height: '78%',
    gap: theme.actionGap,
    paddingTop: theme.actionGap,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderTopWidth: 1,
    borderTopStartRadius: theme.radiusExtraLarge,
    borderTopEndRadius: theme.radiusExtraLarge,
    borderColor: theme.border,
    backgroundColor: theme.background,
  },
  handle: {
    alignSelf: 'center',
    width: 32,
    height: HANDLE_HEIGHT,
    borderRadius: HANDLE_HEIGHT / 2,
    backgroundColor: theme.ring,
  },
  words: {
    gap: theme.captionGap,
  },
})
