import {
  TextEditor,
  TextEditorSurface,
  TextEditorToolbar,
} from 'touchmade/text-editors'

import copy from '@/copy/text-editors.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const stageWidth = { width: 316, maxWidth: '100%' } as const

export const textEditorsPlayground = createPlayground({
  control: TextEditor,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/text-editors': {
      TextEditor,
      TextEditorSurface,
      TextEditorToolbar,
    },
  },
  start: (
    <TextEditor
      value={copy.playgroundText}
      onChangeText={changesSetting('value')}
      style={stageWidth}
    >
      <TextEditorToolbar />
      <TextEditorSurface />
    </TextEditor>
  ),
  leavesOut: ['defaultValue', 'onPickImage'],
  dataTypes: { labels: 'Partial<EditorLabels>' },
})
