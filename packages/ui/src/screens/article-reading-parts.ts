// How far the reading is, and how long it still takes.
import { useRef, useState } from 'react'

import { countMinutesLeft, countWords } from './reading-time'
import { useReadingPlace } from './use-reading-place'

interface ArticleReadingSettings {
  title: string
  // Every text of the article, to count how long it takes.
  texts: readonly string[]
  // The part to open at: the one from onPartChange last time.
  firstPart: number | undefined
  onPartChange: ((partNumber: number) => void) | undefined
  onFinish: (() => void) | undefined
}

export function useArticleReading({
  title,
  texts,
  firstPart,
  onPartChange,
  onFinish,
}: ArticleReadingSettings) {
  // Someone who scrolls back up doesn't finish the same article twice.
  const finishedTitle = useRef<string | null>(null)
  const wordCount = countWords(texts)

  const [minutesLeft, setMinutesLeft] = useState(
    countMinutesLeft({ wordCount, readShare: 0 }),
  )

  let firstPartId: string | undefined

  if (firstPart != null) {
    firstPartId = `${firstPart}`
  }

  const place = useReadingPlace({
    firstPartId,
    onPartChange: function tellPart(partId) {
      onPartChange?.(Number(partId))
    },
    onRead: function countDown(readShare) {
      const nextMinutesLeft = countMinutesLeft({ wordCount, readShare })

      if (nextMinutesLeft == minutesLeft) {
        return
      }

      setMinutesLeft(nextMinutesLeft)

      if (nextMinutesLeft == 0 && finishedTitle.current != title) {
        finishedTitle.current = title
        onFinish?.()
      }
    },
  })

  return { place, minutesLeft }
}
