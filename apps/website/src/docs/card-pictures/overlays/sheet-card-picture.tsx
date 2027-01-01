import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/sheet.json'

import { StillRow, StillTitle } from '@/docs/card-pictures/still-parts'

export function SheetCardPicture() {
  const [nearestCafe, nextCafe] = copy.showcase.places

  return (
    <View style={styles.screen}>
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.words}>
          <StillTitle>{copy.showcase.sheetTitle}</StillTitle>
          <StillRow isHighlighted label={nearestCafe?.name ?? ''} />
          <StillRow label={nextCafe?.name ?? ''} />
        </View>
      </View>
    </View>
  )
}

const HANDLE_HEIGHT = 4

const styles = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    height: 168,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
    backgroundColor: design.scrim,
  },
  sheet: {
    height: '78%',
    gap: design.actionGap,
    paddingTop: design.actionGap,
    paddingHorizontal: design.buttonPaddingSmall,
    borderTopWidth: 1,
    borderTopStartRadius: design.radiusExtraLarge,
    borderTopEndRadius: design.radiusExtraLarge,
    borderColor: design.border,
    backgroundColor: design.background,
  },
  handle: {
    alignSelf: 'center',
    width: 32,
    height: HANDLE_HEIGHT,
    borderRadius: HANDLE_HEIGHT / 2,
    backgroundColor: design.ring,
  },
  words: {
    gap: design.captionGap,
  },
})
