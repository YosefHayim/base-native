import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import {
  CommentMark,
  CommentThread,
  type ThreadComment,
} from 'touchmade/comment-thread'

import copy from '@/copy/comment-thread.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { readComments, writer } from '@/examples/chat/comment-thread-people'

const longComments = readComments(copy.longComments)

export function CommentThreadExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.threadNote} title={copy.threadTitle}>
        <ExampleCase line={copy.longLine} name={copy.longName} span="full">
          <CommentThread
            defaultComments={longComments}
            number={4}
            quote={copy.longQuote}
            style={styles.thread}
            user={writer}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.resolvedApi}
          name={copy.resolvedName}
          span="full"
        >
          <CommentThread
            defaultComments={longComments}
            defaultResolved
            number={4}
            quote={copy.longQuote}
            resolvedNote={copy.resolvedPreviewNote}
            style={styles.thread}
            user={writer}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sendingNote} title={copy.sendingTitle}>
        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <ThreadWithFailure />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <CommentThread
            quote={copy.emptyQuote}
            style={styles.thread}
            user={writer}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.marksApi} name={copy.marksName} span="full">
          <ThreeMarks />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ThreadWithFailure() {
  const [comments, setComments] = useState(function readStart() {
    return readComments(copy.failedComments)
  })

  function changeStatus(commentId: string, status?: ThreadComment['status']) {
    setComments(function changeOne(current) {
      return current.map(function pickComment(comment): ThreadComment {
        if (comment.id != commentId) {
          return comment
        }

        const { status: _oldStatus, ...sentComment } = comment

        if (status == null) {
          return sentComment
        }

        return { ...sentComment, status }
      })
    })
  }

  function sendAgain(commentId: string) {
    function finishSending() {
      changeStatus(commentId)
    }

    changeStatus(commentId, 'sending')
    setTimeout(finishSending, 900)
  }

  return (
    <CommentThread
      comments={comments}
      onCommentsChange={setComments}
      onRetry={sendAgain}
      quote={copy.failedQuote}
      style={styles.thread}
      user={writer}
    />
  )
}

function ThreeMarks() {
  const [selectedNumber, setSelectedNumber] = useState(1)

  return (
    <View style={styles.marks}>
      {copy.markLabels.map(function showMark(label, position) {
        const number = position + 1

        function selectMark() {
          setSelectedNumber(number)
        }

        return (
          <CommentMark
            key={label}
            label={label}
            number={number}
            onPress={selectMark}
            resolved={number == 3}
            selected={number == selectedNumber}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  thread: {
    maxWidth: 440,
  },
  marks: {
    flexDirection: 'row',
    gap: 8,
  },
})
