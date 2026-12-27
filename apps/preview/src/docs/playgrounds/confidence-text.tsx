import {
  type ConfidencePart,
  ConfidenceText,
} from 'base-native/confidence-text'

import copy from '@/copy/confidence-text.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const parts: ConfidencePart[] = [
  { text: copy.openStart },
  { ...copy.openPart, confidence: 'unsure' },
  { text: copy.end },
]

const answerWidth = { width: 280, maxWidth: '100%' } as const

export const confidenceTextPlayground = createPlayground({
  control: ConfidenceText,
  apiRows: copy.api,
  importsByPath: {
    'base-native/confidence-text': { ConfidenceText },
  },
  dataTypes: { parts: 'ConfidencePart[]', openPart: 'number | null' },
  start: (
    <ConfidenceText
      dimmed={false}
      openPart={null}
      parts={parts}
      style={answerWidth}
      onCheck={changesSettingTo('openPart', null, 'handleCheck')}
      onDimmedChange={changesSetting('dimmed')}
      onOpenPartChange={changesSetting('openPart')}
    />
  ),
  leavesOut: ['openPart', 'defaultOpenPart', 'defaultDimmed'],
})
