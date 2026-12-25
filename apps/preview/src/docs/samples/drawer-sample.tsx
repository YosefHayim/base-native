import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import { StillNote, StillTitle } from './still-parts'

export function DrawerSample() {
  return (
    <View style={looks.screen}>
      <View style={looks.panel}>
        <View style={looks.handle} />
        <StillTitle>{title}</StillTitle>
        <StillNote>{note}</StillNote>
        <Button entrance="none" label={share} size="small" variant="primary" />
      </View>
    </View>
  )
}

const title = 'Share note'
const note = 'Send a link to your team.'
const share = 'Share link'
const screenHeight = 168
const borderWidth = 1
const handleWidth = 48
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
  panel: {
    gap: theme.captionGap,
    padding: theme.buttonPaddingSmall,
    borderTopWidth: borderWidth,
    borderTopStartRadius: theme.radiusLarge,
    borderTopEndRadius: theme.radiusLarge,
    borderColor: theme.border,
    backgroundColor: theme.background,
  },
  handle: {
    alignSelf: 'center',
    width: handleWidth,
    height: handleHeight,
    borderRadius: handleHeight,
    backgroundColor: theme.border,
  },
})
