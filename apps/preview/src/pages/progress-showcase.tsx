import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Progress } from 'base-native/progress'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/progress.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const BOOK_PAGES = 320
const PAGES_PER_SITTING = 40
const STARTING_PAGE = 200

export function ProgressShowcase() {
  const [page, setPage] = useState(STARTING_PAGE)
  const isFinished = page == BOOK_PAGES
  const percentRead = Math.round((page / BOOK_PAGES) * 100)

  function readOn() {
    if (isFinished) {
      setPage(STARTING_PAGE)
      return
    }

    const nextPage = Math.min(page + PAGES_PER_SITTING, BOOK_PAGES)

    setPage(nextPage)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseAuthor}</Text>
      </View>

      <View style={looks.reading}>
        <Progress entrance="none" value={percentRead} />
        <Text style={looks.line}>
          {copy.showcasePage} {page} {copy.showcaseOf} {BOOK_PAGES} ·{' '}
          {percentRead}%
        </Text>
      </View>

      <Button
        entrance="none"
        label={readButtonLabel(isFinished)}
        onPress={readOn}
      />
    </ShowcaseSheet>
  )
}

function readButtonLabel(isFinished: boolean) {
  if (isFinished) {
    return copy.showcaseRestart
  }

  return copy.showcaseRead
}

const looks = StyleSheet.create({
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  reading: {
    gap: 8,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
