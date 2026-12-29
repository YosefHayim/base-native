import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

import {
  StillList,
  StillNote,
  StillRow,
} from '@/docs/card-pictures/still-parts'

export function CommandCardPicture() {
  return (
    <View style={looks.palette}>
      <StillList>
        <View style={looks.search}>
          <StillNote>{placeholder}</StillNote>
        </View>
        <StillRow isHighlighted label={newNote} />
        <StillRow label={searchNotes} />
        <StillRow label={openSettings} />
      </StillList>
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
    minHeight: design.controlHeightLarge,
    // The line under the search runs from edge to edge.
    marginTop: -design.captionGap,
    marginHorizontal: -design.captionGap,
    marginBottom: design.captionGap,
    paddingHorizontal: design.fieldPaddingHorizontal,
    borderBottomWidth: borderWidth,
    borderColor: design.border,
  },
})
