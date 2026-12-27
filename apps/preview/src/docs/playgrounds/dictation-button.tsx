import { DictationButton } from 'base-native/dictation-button'

import copy from '@/copy/dictation-button.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const dictationButtonPlayground = createPlayground({
  control: DictationButton,
  apiRows: copy.api,
  importsByPath: { 'base-native/dictation-button': { DictationButton } },
  start: (
    <DictationButton
      heardWords=""
      level={0.6}
      listening={true}
      onChangeText={changesSetting('text')}
      onListeningChange={changesSetting('listening')}
      text=""
    />
  ),
  kinds: { level: { type: 'number', least: 0, most: 1, step: 0.05 } },
  leavesOut: ['text', 'heardWords'],
})
