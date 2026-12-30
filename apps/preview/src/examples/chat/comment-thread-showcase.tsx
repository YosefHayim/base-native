import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CommentMark, CommentThread } from 'touchmade/comment-thread'
import { design } from 'touchmade/design'

import copy from '@/copy/comment-thread.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { readComments, writer } from '@/examples/chat/comment-thread-people'
import { Poster } from '@/examples/chat/comment-thread-poster'

const threads = copy.showcaseThreads.map(function readThread(thread) {
  return { ...thread, comments: readComments(thread.comments) }
})

export function CommentThreadShowcase() {
  const [shownId, setShownId] = useState('date')
  const [resolvedIds, setResolvedIds] = useState<readonly string[]>(['title'])
  const openCount = threads.length - resolvedIds.length

  function changeResolved(threadId: string, isResolved: boolean) {
    const otherIds = resolvedIds.filter(function isOther(resolvedId) {
      return resolvedId != threadId
    })

    if (isResolved) {
      setResolvedIds([...otherIds, threadId])
      return
    }

    setResolvedIds(otherIds)
  }

  let line = `${openCount} ${copy.showcaseOpen}`

  if (openCount == 0) {
    line = copy.showcaseAllResolved
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <View style={styles.words}>
          <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
          <Text style={styles.line}>{copy.showcaseLine}</Text>
        </View>
        <Text style={styles.line}>{line}</Text>
      </View>

      <Poster>
        {threads.map(function showMark({ id, number, quote, across, down }) {
          function showThread() {
            setShownId(id)
          }

          return (
            <CommentMark
              key={id}
              label={`${number}, ${quote}`}
              number={number}
              onPress={showThread}
              place={{ across, down }}
              resolved={resolvedIds.includes(id)}
              selected={id == shownId}
            />
          )
        })}
      </Poster>

      <View>
        {threads.map(function showThread({ id, number, quote, comments }) {
          function followResolved(isResolved: boolean) {
            changeResolved(id, isResolved)
          }

          // Every thread stays, so half a sentence waits in it.
          return (
            <View key={id} style={id != shownId && styles.hidden}>
              <CommentThread
                defaultComments={comments}
                number={number}
                onResolvedChange={followResolved}
                quote={quote}
                resolved={resolvedIds.includes(id)}
                user={writer}
              />
            </View>
          )
        })}
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  words: {
    flexShrink: 1,
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  hidden: {
    display: 'none',
  },
})
