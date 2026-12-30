import { StyleSheet, View } from 'react-native'
import {
  TextEditor,
  TextEditorSurface,
  TextEditorToolbar,
} from 'touchmade/text-editors'

import copy from '@/copy/text-editors.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function TextEditorsCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={editorCardPictureHeight}
      cardPictureWidth={editorCardPictureWidth}
    >
      <View style={styles.editor}>
        <TextEditor defaultValue={copy.smallText} entrance="none" size="sm">
          <TextEditorToolbar />
          <TextEditorSurface />
        </TextEditor>
      </View>
    </FittedCardPicture>
  )
}

// Wide enough for all nine buttons to stay on one line.
const editorCardPictureWidth = 420
const editorCardPictureHeight = 156

const styles = StyleSheet.create({
  editor: {
    width: editorCardPictureWidth,
  },
})
