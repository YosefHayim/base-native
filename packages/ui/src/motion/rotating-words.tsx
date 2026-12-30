import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { SharedDirection } from '../design/shared-direction'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useIsOnScreen } from '../illustrations/illustration-on-screen'
import { Text } from '../words-and-labels/text'
import { pickPhoneDirection } from './moving-number'
import { readTextDirection } from './moving-number-text'
import { RESTING_LOOK } from './rotating-words-move'
import { WordMove } from './rotating-words-moving'
import {
  type PiecePlace,
  pickNextWord,
  planEndingShift,
  planPieceMove,
  readPiecePlace,
  type SentencePiece,
  splitSentence,
  writeSpokenSentence,
} from './rotating-words-sentence'

export type RotatingWordsSize = 'sm' | 'md' | 'lg'
export type RotatingWordsEffect = 'rise' | 'fade'
export type RotatingWordsAlign = 'start' | 'center'

interface RotatingWordsProps {
  // {word} is the place where the words change: 'A table for {word} tonight'.
  sentence: string
  words: readonly string[]
  // Milliseconds each word stays.
  pause?: number
  loop?: boolean
  paused?: boolean
  onWordChange?: (word: string) => void
  effect?: RotatingWordsEffect
  size?: RotatingWordsSize
  align?: RotatingWordsAlign
  // What a screen reader says instead of the sentence with all of its words.
  label?: string
  style?: StyleProp<ViewStyle>
}

interface MeasuredSentence {
  pieces: Record<string, PiecePlace>
  wordWidth: number
}

interface Turn {
  wordIndex: number
  lastWordIndex: number
  // Counts the changes, so that each one moves anew.
  count: number
  // The places in the last sentence and in this one.
  from: MeasuredSentence
  to: MeasuredSentence
}

interface SentenceLook {
  letters: StyleProp<TextStyle>
  row: StyleProp<ViewStyle>
}

interface HiddenSentenceProps {
  pieces: readonly SentencePiece[]
  word: string
  look: SentenceLook
  isRightToLeft: boolean
  onMeasure: (measured: Partial<MeasuredSentence>) => void
}

interface ShownSentenceProps {
  pieces: readonly SentencePiece[]
  words: readonly string[]
  turn: Turn
  look: SentenceLook
  effect: RotatingWordsEffect
  letterHeight: number
  isRightToLeft: boolean
}

export function RotatingWords({
  sentence,
  words,
  pause = 2200,
  loop = true,
  paused = false,
  onWordChange,
  effect = 'rise',
  size = 'lg',
  align = 'start',
  label,
  style,
}: RotatingWordsProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const frame = useRef<ViewInstance>(null)
  const isOnScreen = useIsOnScreen(frame)
  const isMotionReduced = useReducedMotion()
  const [isUnderMouse, setIsUnderMouse] = useState(false)
  const [turn, setTurn] = useState<Turn>(FIRST_TURN)
  const measured = useRef<Record<string, MeasuredSentence>>({})
  const pieces = useMemo(
    function split() {
      return splitSentence(sentence)
    },
    [sentence],
  )

  // The words stand in the order of their own language, on the side where the
  // app begins to read.
  const isAppRightToLeft = useRightToLeft()
  const sentenceDirection = readTextDirection(sentence)
  const isSentenceRightToLeft = sentenceDirection == 'rtl'
  const isAtTheRight = isAppRightToLeft && isSentenceRightToLeft == false

  const letterHeight = pickLetterHeight(size, design)
  const look = {
    letters: pickLetters(size, styles),
    row: [
      styles.row,
      { columnGap: letterHeight * SPACE_SHARE },
      isAtTheRight && styles.atTheRight,
      align == 'center' && styles.centered,
    ],
  }

  const nextWordIndex = pickNextWord({
    wordIndex: turn.wordIndex,
    wordCount: words.length,
    isLooping: loop,
  })
  const isWaiting =
    paused || isUnderMouse || isMotionReduced || isOnScreen == false

  const showNextWord = useEffectEvent(function showNextWord(wordIndex: number) {
    const word = words[wordIndex] ?? ''
    const lastWord = words[turn.wordIndex] ?? ''

    setTurn({
      wordIndex,
      lastWordIndex: turn.wordIndex,
      count: turn.count + 1,
      from: measured.current[lastWord] ?? NOT_MEASURED,
      to: measured.current[word] ?? NOT_MEASURED,
    })

    if (onWordChange != null) {
      onWordChange(word)
    }
  })

  useEffect(
    function changeAfterPause() {
      if (isWaiting || nextWordIndex == null) {
        return
      }

      const nextTurn = setTimeout(function changeWord() {
        showNextWord(nextWordIndex)
      }, pause)

      return function stopWaiting() {
        clearTimeout(nextTurn)
      }
    },
    [isWaiting, nextWordIndex, pause],
  )

  function holdStill() {
    setIsUnderMouse(true)
  }

  function goOn() {
    setIsUnderMouse(false)
  }

  // Every sentence is there without being seen. So the place of each word is
  // known before it moves, and the longest one keeps room for all.
  function measureSentence(word: string) {
    return (
      <HiddenSentence
        isRightToLeft={isSentenceRightToLeft}
        key={word}
        look={look}
        onMeasure={function rememberSentence(next) {
          const known = measured.current[word] ?? NOT_MEASURED

          measured.current[word] = {
            wordWidth: next.wordWidth ?? known.wordWidth,
            pieces: { ...known.pieces, ...next.pieces },
          }
        }}
        pieces={pieces}
        word={word}
      />
    )
  }

  return (
    <View
      onPointerEnter={holdStill}
      onPointerLeave={goOn}
      ref={frame}
      style={[styles.frame, style]}
    >
      <SharedDirection value={sentenceDirection}>
        <View
          aria-hidden
          dir={sentenceDirection}
          style={[styles.pile, pickPhoneDirection(sentenceDirection)]}
        >
          {words.map(measureSentence)}

          <ShownSentence
            effect={effect}
            isRightToLeft={isSentenceRightToLeft}
            letterHeight={letterHeight}
            look={look}
            pieces={pieces}
            turn={turn}
            words={words}
          />
        </View>
      </SharedDirection>

      <View style={styles.spokenFrame}>
        <Text style={[look.letters, styles.unseen]}>
          {label ?? writeSpokenSentence(sentence, words)}
        </Text>
      </View>
    </View>
  )
}

function HiddenSentence({
  pieces,
  word,
  look,
  isRightToLeft,
  onMeasure,
}: HiddenSentenceProps) {
  const styles = useStyles(createStyles)

  function measureWord({ nativeEvent }: LayoutChangeEvent) {
    onMeasure({ wordWidth: nativeEvent.layout.width })
  }

  function hidePiece({ id, changes, before, after }: SentencePiece) {
    function measurePiece({ nativeEvent }: LayoutChangeEvent) {
      const place = readPiecePlace(nativeEvent.layout, isRightToLeft)

      onMeasure({ pieces: { [id]: place } })
    }

    return (
      <View key={id} onLayout={measurePiece} style={styles.piece}>
        {before != '' && <Text style={look.letters}>{before}</Text>}
        {changes && (
          <View onLayout={measureWord} style={styles.word}>
            <Text style={look.letters}>{word}</Text>
          </View>
        )}
        {after != '' && <Text style={look.letters}>{after}</Text>}
      </View>
    )
  }

  return <View style={[look.row, styles.hidden]}>{pieces.map(hidePiece)}</View>
}

function ShownSentence({
  pieces,
  words,
  turn,
  look,
  effect,
  letterHeight,
  isRightToLeft,
}: ShownSentenceProps) {
  const styles = useStyles(createStyles)

  const word = words[turn.wordIndex] ?? words[0] ?? ''
  const lastWord = words[turn.lastWordIndex] ?? ''
  const hasChanged = turn.count > 0
  let rise = 0

  if (effect == 'rise') {
    rise = letterHeight * RISE_SHARE
  }

  function showChangingWord(ending: string) {
    if (hasChanged == false) {
      return (
        <>
          <Text style={[look.letters, styles.changingInk]}>{word}</Text>
          {ending != '' && (
            <Text style={[look.letters, styles.ink]}>{ending}</Text>
          )}
        </>
      )
    }

    const endingShift = planEndingShift({
      fromWidth: turn.from.wordWidth,
      toWidth: turn.to.wordWidth,
      isRightToLeft,
    })

    // The last word may be longer than the place of the new one. A little more
    // than it needs, because a browser measures whole pixels.
    const leavingSize = { width: turn.from.wordWidth + letterHeight }

    return (
      <>
        <View style={styles.word}>
          <WordMove
            from={RESTING_LOOK}
            milliseconds={LEAVE_MILLISECONDS}
            style={[styles.leavingWord, leavingSize]}
            to={{ opacity: 0, shift: 0, drop: -rise }}
          >
            <Text style={[look.letters, styles.changingInk]}>{lastWord}</Text>
          </WordMove>

          <WordMove
            delay={ARRIVE_DELAY_MILLISECONDS}
            from={{ opacity: 0, shift: 0, drop: rise }}
            milliseconds={SLIDE_MILLISECONDS}
            to={RESTING_LOOK}
          >
            <Text style={[look.letters, styles.changingInk]}>{word}</Text>
          </WordMove>
        </View>

        {ending != '' && (
          <WordMove
            from={{ ...RESTING_LOOK, shift: endingShift }}
            milliseconds={SLIDE_MILLISECONDS}
            to={RESTING_LOOK}
          >
            <Text style={[look.letters, styles.ink]}>{ending}</Text>
          </WordMove>
        )}
      </>
    )
  }

  function showPiece({ id, changes, before: start, after }: SentencePiece) {
    const move = planPieceMove({
      from: turn.from.pieces[id],
      to: turn.to.pieces[id],
    })

    return (
      <WordMove
        from={{ ...RESTING_LOOK, ...move }}
        key={`${turn.count} ${id}`}
        milliseconds={SLIDE_MILLISECONDS}
        style={styles.piece}
        to={RESTING_LOOK}
      >
        {start != '' && <Text style={[look.letters, styles.ink]}>{start}</Text>}
        {changes && showChangingWord(after)}
      </WordMove>
    )
  }

  return <View style={look.row}>{pieces.map(showPiece)}</View>
}

const NOT_MEASURED: MeasuredSentence = { pieces: {}, wordWidth: 0 }

const FIRST_TURN: Turn = {
  wordIndex: 0,
  lastWordIndex: 0,
  count: 0,
  from: NOT_MEASURED,
  to: NOT_MEASURED,
}

const SLIDE_MILLISECONDS = 560
const LEAVE_MILLISECONDS = 260
const ARRIVE_DELAY_MILLISECONDS = 110
const RISE_SHARE = 0.6

// A space in most fonts is about a quarter of the letters' size.
const SPACE_SHARE = 0.25

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    pile: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      userSelect: 'none',
    },
    // Every sentence lies on the one before, so the highest makes the room.
    row: {
      width: '100%',
      flexShrink: 0,
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginEnd: '-100%',
    },
    atTheRight: {
      justifyContent: 'flex-end',
    },
    centered: {
      justifyContent: 'center',
    },
    // Still as wide as the shown sentence, but it never makes a parent wider.
    hidden: {
      width: 0,
      minWidth: '100%',
      opacity: 0,
    },
    piece: {
      flexDirection: 'row',
      maxWidth: '100%',
    },
    word: {
      flexShrink: 1,
    },
    leavingWord: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    spokenFrame: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    unseen: {
      color: design.transparent,
    },
    ink: {
      color: design.foreground,
    },
    changingInk: {
      color: design.primaryInk,
    },
    lettersSmall: {
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * 1.5,
    },
    lettersMedium: {
      fontSize: design.bodySize,
      fontWeight: '500',
      lineHeight: design.bodySize * 1.5,
    },
    lettersLarge: {
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: design.pageTitleSize * 1.25,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickLetters(size: RotatingWordsSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.lettersSmall

    case 'md':
      return styles.lettersMedium

    case 'lg':
      return styles.lettersLarge
  }
}

function pickLetterHeight(size: RotatingWordsSize, design: Design): number {
  switch (size) {
    case 'sm':
      return design.labelSize

    case 'md':
      return design.bodySize

    case 'lg':
      return design.pageTitleSize
  }
}

prepareStyles(createStyles)
