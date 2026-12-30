import { StyleSheet, View } from 'react-native'
import { ConversationScreen } from 'touchmade/conversation-screen'

import copy from '@/copy/conversation-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleGroupMessages } from '@/docs/example-apps/conversation-example'
import { exampleApp } from '@/docs/example-apps/example-app'

const firstMessages = exampleGroupMessages.slice(0, 3)

export function ConversationScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <View style={styles.shortScreen}>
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

const styles = StyleSheet.create({
  // The card only shows the top of the phone, and messages start at the bottom
  // of the screen. On a short one they reach the top.
  shortScreen: {
    height: 350,
  },
})
