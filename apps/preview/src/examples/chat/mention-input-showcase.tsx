import { useRef, useState } from 'react'
import {
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { design } from 'touchmade/design'
import {
  MentionInput,
  type MentionMessage,
  MentionText,
} from 'touchmade/mention-input'

import copy from '@/copy/mention-input.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { facesByName, giveFace } from '@/docs/example-apps/example-people'

const colleagues = copy.people.map(giveFace)

interface TaskComment {
  id: string
  writer: string
  message: MentionMessage
}

const FIRST_COMMENTS: readonly TaskComment[] = [
  { id: 'first', writer: copy.showcaseFirstName, message: copy.showcaseFirst },
]

export function MentionInputShowcase() {
  const [comments, setComments] = useState(FIRST_COMMENTS)
  const thread = useRef<ScrollViewInstance>(null)

  function addComment(message: MentionMessage) {
    const id = `comment-${comments.length}`

    setComments([...comments, { id, writer: copy.you, message }])
  }

  function scrollToLatest() {
    thread.current?.scrollToEnd({ animated: false })
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.comments}
        onContentSizeChange={scrollToLatest}
        ref={thread}
        style={styles.thread}
      >
        {comments.map(showComment)}
      </ScrollView>

      <MentionInput
        entrance="none"
        label={copy.fieldLabel}
        maxLines={4}
        onSend={addComment}
        people={colleagues}
        words={{ people: copy.peopleLabel, send: copy.sendLabel }}
        placeholder={copy.placeholder}
      />
    </ShowcaseSheet>
  )
}

function showComment({ id, writer, message }: TaskComment) {
  return (
    <View key={id} style={styles.comment}>
      <Avatar
        blinks={false}
        entrance="none"
        name={writer}
        person={facesByName[writer]}
        size="sm"
      />
      <View style={styles.words}>
        <Text style={styles.writer}>{writer}</Text>
        <MentionText message={message} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  thread: {
    height: 224,
    flexGrow: 0,
  },
  comments: {
    gap: 16,
  },
  comment: {
    flexDirection: 'row',
    gap: 10,
  },
  words: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  writer: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
