import {
  CommentMark,
  CommentThread,
  type ThreadComment,
} from 'base-native/comment-thread'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/comment-thread.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { readComments } from '@/pages/comment-thread-people'

const longComments = readComments(copy.longComments)

export function CommentThreadPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.threadNote} title={copy.threadTitle}>
        <SampleCase line={copy.longLine} name={copy.longName} span="full">
          <CommentThread
            defaultComments={longComments}
            number={4}
            quote={copy.longQuote}
            style={looks.thread}
            user={copy.people.noa}
          />
        </SampleCase>

        <SampleCase api={copy.resolvedApi} name={copy.resolvedName} span="full">
          <CommentThread
            defaultComments={longComments}
            defaultResolved
            number={4}
            quote={copy.longQuote}
            resolvedNote={copy.resolvedPreviewNote}
            style={looks.thread}
            user={copy.people.noa}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sendingNote} title={copy.sendingTitle}>
        <SampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <ThreadWithFailure />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <CommentThread
            quote={copy.emptyQuote}
            style={looks.thread}
            user={copy.people.noa}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <SampleCase api={copy.marksApi} name={copy.marksName} span="full">
          <ThreeMarks />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
      style={looks.thread}
      user={copy.people.noa}
    />
  )
}

function ThreeMarks() {
  const [selectedNumber, setSelectedNumber] = useState(1)

  return (
    <View style={looks.marks}>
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

const looks = StyleSheet.create({
  thread: {
    maxWidth: 440,
  },
  marks: {
    flexDirection: 'row',
    gap: 8,
  },
})
