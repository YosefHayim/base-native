import { EditableText } from 'touchmade/editable-text'

import copy from '@/copy/editable-text.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const textSize = { width: 260 }
const titleLetters = { fontSize: 20, fontWeight: '600' } as const

export const editableTextPlayground = createPlayground({
  control: EditableText,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/editable-text': { EditableText },
  },
  start: (
    <EditableText
      label={copy.titleLabel}
      maxLength={60}
      onSave={changesSetting('value')}
      placeholder={copy.placeholder}
      style={textSize}
      textStyle={titleLetters}
      value={copy.titleText}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: { maxLength: { type: 'number', least: 10, most: 200, step: 10 } },
})
