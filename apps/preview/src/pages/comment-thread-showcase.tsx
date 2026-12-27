import { CommentMark, CommentThread } from 'base-native/comment-thread'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/comment-thread.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { readComments } from '@/pages/comment-thread-people'
import { Poster } from '@/pages/comment-thread-poster'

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
      <View style={looks.heading}>
        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>{copy.showcaseLine}</Text>
        </View>
        <Text style={looks.line}>{line}</Text>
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
            <View key={id} style={id != shownId && looks.hidden}>
              <CommentThread
                defaultComments={comments}
                number={number}
                onResolvedChange={followResolved}
                quote={quote}
                resolved={resolvedIds.includes(id)}
                user={copy.people.noa}
              />
            </View>
          )
        })}
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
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
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  hidden: {
    display: 'none',
  },
})
