import { ChatInput } from 'touchmade/chat-input'

import copy from '@/copy/chat-input.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

export const chatInputPlayground = createPlayground({
  control: ChatInput,
  apiRows: copy.api,
  importsByPath: { 'touchmade/chat-input': { ChatInput } },
  start: (
    <ChatInput
      value={copy.sampleMessage}
      busy={false}
      placeholder={copy.showcasePlaceholder}
      onAttach={handleAttach}
      onChangeText={changesSetting('value')}
      onSend={changesSettingTo('busy', true, 'handleSend')}
      onStop={changesSettingTo('busy', false, 'handleStop')}
    />
  ),
  isWide: true,
})

function handleAttach() {}
