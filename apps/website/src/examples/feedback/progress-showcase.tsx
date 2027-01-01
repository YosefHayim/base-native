import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Progress } from 'touchmade/progress'

import copy from '@/copy/progress.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseAuthor}</Text>
      </View>

      <View style={styles.reading}>
        <Progress entrance="none" value={percentRead} />
        <Text style={styles.line}>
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

const styles = StyleSheet.create({
  words: {
    gap: 2,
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
