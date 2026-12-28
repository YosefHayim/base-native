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
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MessagePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.chatNote} title={copy.chatTitle}>
        <SampleCase
          api={copy.bothSidesApi}
          name={copy.bothSidesName}
          span="full"
        >
          <BothSidesSample />
        </SampleCase>

        <SampleCase api={copy.statusApi} name={copy.statusName} span="half">
          <StatusSample />
        </SampleCase>

        <SampleCase
          api={copy.reactionsApi}
          name={copy.reactionsName}
          span="half"
        >
          <ReactionsSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function BothSidesSample() {
  return (
    <MessageGroup style={looks.chat}>
      <Message entrance="none">
        <MessageAvatar>{copy.startAvatar}</MessageAvatar>

        <MessageContent>
          <MessageHeader>{copy.startHeader}</MessageHeader>
          <Text style={looks.note}>{copy.startNote}</Text>
          <MessageFooter>{copy.startFooter}</MessageFooter>
        </MessageContent>
      </Message>

      <Message align="end" entrance="none">
        <MessageAvatar>{copy.endAvatar}</MessageAvatar>

        <MessageContent style={looks.mine}>
          <MessageHeader>{copy.endHeader}</MessageHeader>
          <Text style={looks.note}>{copy.endNote}</Text>
          <MessageFooter>{copy.endFooter}</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}

export function StatusSample() {
  return (
    <MessageGroup style={looks.chat}>
      <Message align="end" entrance="none">
        <MessageContent style={looks.mine}>
          <Text style={looks.note}>{copy.readNote}</Text>
          <MessageStatus label={copy.readMark} status="read" />
        </MessageContent>
      </Message>

      <Message align="end" entrance="none">
        <MessageContent style={looks.mine}>
          <Text style={looks.note}>{copy.sentNote}</Text>
          <MessageStatus label={copy.sentMark} status="sent" />
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}

export function ReactionsSample() {
  return (
    <Message entrance="none">
      <MessageAvatar>{copy.startAvatar}</MessageAvatar>

      <MessageContent>
        <MessageHeader>{copy.startHeader}</MessageHeader>
        <Text style={looks.note}>{copy.reactionNote}</Text>

        <View style={looks.reactions}>
          <MessageReaction count={copy.likeStart} label={copy.likeLabel} />
          <MessageReaction count={copy.thanksStart} label={copy.thanksLabel} />
        </View>
      </MessageContent>
    </Message>
  )
}

const looks = StyleSheet.create({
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
