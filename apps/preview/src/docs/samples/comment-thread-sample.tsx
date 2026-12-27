import { CommentThread } from 'base-native/comment-thread'
import { StyleSheet } from 'react-native'

import copy from '@/copy/comment-thread.json'

export function CommentThreadSample() {
  return (
    <CommentThread
      defaultComments={[
        {
          id: 'question',
          author: copy.people.ines,
          text: copy.sampleComment,
          timeLabel: '09:12',
        },
        {
          id: 'answer',
          author: copy.people.tomas,
          text: copy.sampleAnswer,
          timeLabel: '09:40',
        },
      ]}
      number={1}
      quote={copy.sampleQuote}
      style={looks.thread}
    />
  )
}

const looks = StyleSheet.create({
  thread: {
    width: 220,
  },
})
