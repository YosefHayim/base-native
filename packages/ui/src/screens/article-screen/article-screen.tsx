import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { useArticleReading } from '../article-reading-parts'
import { type ArticlePart, ArticleText } from '../article-text'
import { type ArticleAuthor, ArticleTop } from '../article-top'
import { LetterSize, LetterSizeButton } from '../letter-size'
import { NextArticle } from '../next-article'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import { ScreenReadingFrame } from '../screen-reading-frame'
import {
  type ArticleLetterSize,
  type ArticleWords,
  useArticleWords,
} from './words'

export type { ArticlePart } from '../article-text'
export type { ArticleAuthor } from '../article-top'
export type { NextArticle } from '../next-article'
export type { ArticleLetterSize, ArticleWords } from './words'

interface ArticleScreenProps {
  title: string
  line?: string
  picture?: ReactNode
  author?: ArticleAuthor
  // Written the way people read a date, such as 3 December.
  publishedOn?: string
  parts: readonly ArticlePart[]
  next?: NextArticle
  defaultLetterSize?: ArticleLetterSize
  // The part to open at: the one from onPartChange last time.
  firstPart?: number
  words?: Partial<ArticleWords>
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onLetterSizeChange?: ((letterSize: ArticleLetterSize) => void) | undefined
  onPartChange?: ((partNumber: number) => void) | undefined
  onFinish?: (() => void) | undefined
  onBack?: (() => void) | undefined
}

export function ArticleScreen({
  title,
  line,
  picture,
  author,
  publishedOn,
  parts,
  next,
  defaultLetterSize = 'normal',
  firstPart,
  words: passedWords,
  insets = NO_INSETS,
  style,
  onLetterSizeChange,
  onPartChange,
  onFinish,
  onBack,
}: ArticleScreenProps) {
  const words = useArticleWords(passedWords)
  const styles = useStyles(createStyles)
  const [letterSize, setLetterSize] = useState(defaultLetterSize)
  const [areSizesOpen, setAreSizesOpen] = useState(false)

  const { place, minutesLeft } = useArticleReading({
    title,
    texts: parts.map(readPartText),
    firstPart,
    onPartChange,
    onFinish,
  })

  let timeLeft = words.minutesLeft(minutesLeft)

  if (minutesLeft == 0) {
    timeLeft = words.finished
  }

  function changeLetterSize(nextLetterSize: ArticleLetterSize) {
    if (nextLetterSize == letterSize) {
      return
    }

    place.holdPlace()
    setLetterSize(nextLetterSize)
    onLetterSizeChange?.(nextLetterSize)
  }

  // Inside the frame, each element is one area. To take one out, delete it.
  return (
    <ScreenReadingFrame
      action={
        <LetterSizeButton
          open={areSizesOpen}
          words={passedWords}
          onPress={function changeOpen() {
            setAreSizesOpen(areSizesOpen == false)
          }}
        />
      }
      backLabel={words.back}
      insets={insets}
      panel={
        areSizesOpen && (
          <LetterSize
            chosen={letterSize}
            words={passedWords}
            onChoose={changeLetterSize}
          />
        )
      }
      place={place}
      style={style}
      whereAmI={
        <MovingNumber usualEffect="roll" style={styles.timeLeft}>
          {timeLeft}
        </MovingNumber>
      }
      onBack={onBack}
    >
      <ArticleTop
        author={author}
        line={line}
        picture={picture}
        publishedOn={publishedOn}
        title={title}
      />

      <ArticleText
        keepPart={place.keepPart}
        letterSize={letterSize}
        parts={parts}
      />

      <NextArticle next={next} words={passedWords} />
    </ScreenReadingFrame>
  )
}

function readPartText(part: ArticlePart): string {
  if (part.kind == 'picture') {
    return part.line ?? ''
  }

  return part.text
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    timeLeft: {
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
