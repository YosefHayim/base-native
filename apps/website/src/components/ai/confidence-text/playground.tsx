import { type ConfidencePart, ConfidenceText } from 'touchmade/confidence-text'
import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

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
    'touchmade/confidence-text': { ConfidenceText },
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
