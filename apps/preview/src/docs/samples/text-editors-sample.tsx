import {
  TextEditor,
  TextEditorSurface,
  TextEditorToolbar,
} from 'base-native/text-editors'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/text-editors.json'

import { FittedSample } from './sample-frame'

export function TextEditorsSample() {
  return (
    <FittedSample
      sampleHeight={editorSampleHeight}
      sampleWidth={editorSampleWidth}
    >
      <View style={looks.editor}>
        <TextEditor defaultValue={copy.smallText} entrance="none" size="sm">
          <TextEditorToolbar />
          <TextEditorSurface />
        </TextEditor>
      </View>
    </FittedSample>
  )
}

// Wide enough for all nine buttons to stay on one line.
const editorSampleWidth = 408
const editorSampleHeight = 156

const looks = StyleSheet.create({
  editor: {
    width: editorSampleWidth,
  },
})
