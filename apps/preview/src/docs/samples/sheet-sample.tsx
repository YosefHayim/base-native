import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import { StillNote, StillTitle } from './still-parts'

export function SheetSample() {
  return (
    <View style={looks.screen}>
      <View style={looks.panel}>
        <StillTitle>{title}</StillTitle>
        <StillNote>{note}</StillNote>
        <Button entrance="none" label={save} size="small" variant="primary" />
      </View>
    </View>
  )
}

const title = 'Edit note'
const note = 'Change the title, then save.'
const save = 'Save'
const screenHeight = 168
const borderWidth = 1

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    height: screenHeight,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.scrim,
  },
  panel: {
    width: '68%',
    gap: theme.actionGap,
    padding: theme.buttonPaddingHorizontal,
    borderStartWidth: borderWidth,
    borderColor: theme.border,
    backgroundColor: theme.background,
  },
})
