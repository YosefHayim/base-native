import {
  type EditorLabels,
  TextEditor,
  TextEditorSurface,
  TextEditorToolbar,
} from 'base-native/text-editors'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/text-editors.json'

import { FittedSample } from './sample-frame'

const editorLabels: EditorLabels = copy.labels

export function TextEditorsSample() {
  return (
    <FittedSample
      sampleHeight={editorSampleHeight}
      sampleWidth={editorSampleWidth}
    >
      <View style={looks.editor}>
        <TextEditor
          defaultValue={copy.smallText}
          entrance="none"
          labels={editorLabels}
          size="sm"
        >
          <TextEditorToolbar />
          <TextEditorSurface />
        </TextEditor>
      </View>
    </FittedSample>
  )
}

// Wide enough for the nine formatting marks to stay on one line.
const editorSampleWidth = 300
const editorSampleHeight = 152

const looks = StyleSheet.create({
  editor: {
    width: editorSampleWidth,
  },
})
