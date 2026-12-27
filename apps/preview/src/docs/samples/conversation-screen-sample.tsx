import { ConversationScreen } from 'base-native/conversation-screen'

import copy from '@/copy/conversation-screen.json'

import { exampleGroupMessages } from '../conversation-example'
import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

// The card only shows the top of the phone, and messages start at the bottom of
// the screen. So the screen is short here, and its messages reach the top.
const shortScreen = { flex: 0, height: 350 }
const firstMessages = exampleGroupMessages.slice(0, 3)

export function ConversationScreenSample() {
  return (
    <ScreenSample>
      <ConversationScreen
        conversationId="studio"
        group={true}
        messages={firstMessages}
        person={{ name: copy.group, line: copy.groupLine }}
        style={shortScreen}
        onSend={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
