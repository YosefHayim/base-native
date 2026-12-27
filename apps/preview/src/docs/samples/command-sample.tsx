import { design } from 'base-native/design'
import { StyleSheet, View } from 'react-native'

import { StillMenu, StillNote, StillRow } from './still-parts'

export function CommandSample() {
  return (
    <View style={looks.palette}>
      <StillMenu>
        <View style={looks.search}>
          <StillNote>{placeholder}</StillNote>
        </View>
        <StillRow isHighlighted label={newNote} />
        <StillRow label={searchNotes} />
        <StillRow label={openSettings} />
      </StillMenu>
    </View>
  )
}

const placeholder = 'Type a command…'
const newNote = 'New note'
const searchNotes = 'Search notes'
const openSettings = 'Open settings'
const borderWidth = 1

const looks = StyleSheet.create({
  palette: {
    alignSelf: 'stretch',
  },
  search: {
    justifyContent: 'center',
    minHeight: design.controlHeight,
    marginBottom: design.captionGap,
    paddingHorizontal: design.actionGap,
    borderBottomWidth: borderWidth,
    borderColor: design.border,
  },
})
