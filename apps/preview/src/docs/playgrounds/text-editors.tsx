import {
  TextEditor,
  TextEditorSurface,
  TextEditorToolbar,
} from 'base-native/text-editors'

import copy from '@/copy/text-editors.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const stageWidth = { width: 316, maxWidth: '100%' } as const

export const textEditorsPlayground = createPlayground({
  control: TextEditor,
  apiRows: copy.api,
  importsByPath: {
    'base-native/text-editors': {
      TextEditor,
      TextEditorSurface,
      TextEditorToolbar,
    },
  },
  start: (
    <TextEditor
      labels={copy.labels}
      value={copy.playgroundText}
      onChangeText={changesSetting('value')}
      style={stageWidth}
    >
      <TextEditorToolbar />
      <TextEditorSurface />
    </TextEditor>
  ),
  leavesOut: ['defaultValue'],
  dataTypes: { labels: 'EditorLabels' },
})
