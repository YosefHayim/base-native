import { ChatInput } from 'touchmade/chat-input'
import { DictationButton } from 'touchmade/dictation-button'
import { Entrance } from 'touchmade/entrance'

import copy from '@/copy/dictation-button.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const dictationButtonPlayground = createPlayground({
  control: DictationButton,
  apiRows: copy.api,
  otherKitParts: [ChatInput, Entrance],
  importsByPath: { 'touchmade/dictation-button': { DictationButton } },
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
