import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from 'touchmade/message'

import copy from '@/copy/message.json'

export function MessageCardPicture() {
  return (
    <View style={styles.plate}>
      <Message entrance="none">
        <MessageAvatar>{copy.startAvatar}</MessageAvatar>

        <MessageContent>
          <MessageHeader>{copy.startHeader}</MessageHeader>
          <Text style={styles.note}>{copy.startNote}</Text>
          <MessageFooter>{copy.startFooter}</MessageFooter>
        </MessageContent>
      </Message>
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  note: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})
