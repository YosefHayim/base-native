import { design } from 'base-native/design'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from 'base-native/message'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/message.json'

export function MessageSample() {
  return (
    <View style={looks.plate}>
      <Message entrance="none">
        <MessageAvatar>{copy.startAvatar}</MessageAvatar>

        <MessageContent>
          <MessageHeader>{copy.startHeader}</MessageHeader>
          <Text style={looks.note}>{copy.startNote}</Text>
          <MessageFooter>{copy.startFooter}</MessageFooter>
        </MessageContent>
      </Message>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  note: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})
