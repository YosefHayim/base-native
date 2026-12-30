import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
  MessageReaction,
  MessageStatus,
} from 'touchmade/message'

import copy from '@/copy/message.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function MessageExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.chatNote} title={copy.chatTitle}>
        <ExampleCase
          api={copy.bothSidesApi}
          name={copy.bothSidesName}
          span="full"
        >
          <BothSidesExample />
        </ExampleCase>

        <ExampleCase api={copy.statusApi} name={copy.statusName} span="half">
          <StatusExample />
        </ExampleCase>

        <ExampleCase
          api={copy.reactionsApi}
          name={copy.reactionsName}
          span="half"
        >
          <ReactionsExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function BothSidesExample() {
  return (
    <MessageGroup style={styles.chat}>
      <Message entrance="none">
        <MessageAvatar>{copy.startAvatar}</MessageAvatar>

        <MessageContent>
          <MessageHeader>{copy.startHeader}</MessageHeader>
          <Text style={styles.note}>{copy.startNote}</Text>
          <MessageFooter>{copy.startFooter}</MessageFooter>
        </MessageContent>
      </Message>

      <Message align="end" entrance="none">
        <MessageAvatar>{copy.endAvatar}</MessageAvatar>

        <MessageContent style={styles.mine}>
          <MessageHeader>{copy.endHeader}</MessageHeader>
          <Text style={styles.note}>{copy.endNote}</Text>
          <MessageFooter>{copy.endFooter}</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}

export function StatusExample() {
  return (
    <MessageGroup style={styles.chat}>
      <Message align="end" entrance="none">
        <MessageContent style={styles.mine}>
          <Text style={styles.note}>{copy.readNote}</Text>
          <MessageStatus label={copy.readMark} status="read" />
        </MessageContent>
      </Message>

      <Message align="end" entrance="none">
        <MessageContent style={styles.mine}>
          <Text style={styles.note}>{copy.sentNote}</Text>
          <MessageStatus label={copy.sentMark} status="sent" />
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}

export function ReactionsExample() {
  return (
    <Message entrance="none">
      <MessageAvatar>{copy.startAvatar}</MessageAvatar>

      <MessageContent>
        <MessageHeader>{copy.startHeader}</MessageHeader>
        <Text style={styles.note}>{copy.reactionNote}</Text>

        <View style={styles.reactions}>
          <MessageReaction count={copy.likeStart} label={copy.likeLabel} />
          <MessageReaction count={copy.thanksStart} label={copy.thanksLabel} />
        </View>
      </MessageContent>
    </Message>
  )
}

const styles = StyleSheet.create({
  chat: {
    gap: 20,
  },
  mine: {
    alignItems: 'flex-end',
  },
  note: {
    color: design.foreground,
    fontSize: design.bodySize,
    lineHeight: 24,
  },
  reactions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: design.actionGap,
  },
})
