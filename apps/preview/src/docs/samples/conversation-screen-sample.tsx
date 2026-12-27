import { ConversationScreen } from 'base-native/conversation-screen'

import copy from '@/copy/conversation-screen.json'

import { exampleGroupMessages } from '../conversation-example'
import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

// Only the first ones, because the card shows the top of the phone.
const firstMessages = exampleGroupMessages.slice(0, 3)

export function ConversationScreenSample() {
  return (
    <ScreenSample>
      <ConversationScreen
        conversationId="studio"
        group={true}
        messages={firstMessages}
        person={{ name: copy.group, line: copy.groupLine }}
        onSend={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
