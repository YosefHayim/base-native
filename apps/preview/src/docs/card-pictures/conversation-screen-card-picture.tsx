import { StyleSheet, View } from 'react-native'
import { ConversationScreen } from 'touchmade/conversation-screen'

import copy from '@/copy/conversation-screen.json'

import { exampleGroupMessages } from '../conversation-example'
import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

const firstMessages = exampleGroupMessages.slice(0, 3)

export function ConversationScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <View style={looks.shortScreen}>
        <ConversationScreen
          conversationId="studio"
          group={true}
          messages={firstMessages}
          person={{ name: copy.group, line: copy.groupLine }}
          onSend={exampleApp.opensAnotherScreen}
        />
      </View>
    </ScreenCardPicture>
  )
}

const looks = StyleSheet.create({
  // The card only shows the top of the phone, and messages start at the bottom
  // of the screen. On a short one they reach the top.
  shortScreen: {
    height: 350,
  },
})
