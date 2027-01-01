import { StyleSheet } from 'react-native'
import { CommentThread } from 'touchmade/comment-thread'

import copy from '@/copy/comment-thread.json'

import { giveFace } from '@/docs/example-apps/example-people'

export function CommentThreadCardPicture() {
  return (
    <CommentThread
      defaultComments={[
        {
          id: 'question',
          author: giveFace(copy.people.ines),
          text: copy.sampleComment,
          timeLabel: '09:12',
        },
        {
          id: 'answer',
          author: giveFace(copy.people.tomas),
          text: copy.sampleAnswer,
          timeLabel: '09:40',
        },
      ]}
      number={1}
      quote={copy.sampleQuote}
      style={styles.thread}
    />
  )
}

const styles = StyleSheet.create({
  thread: {
    width: 220,
  },
})
