// How a live pill works. How it looks is in live-pill.tsx.
import {
  type ComponentRef,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { ColorToken } from '../design/design'
import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { NumberEffect } from '../motion/moving-number'
import {
  CARD_SHIFT,
  describeMoves,
  HEADER_DROP,
  springTo,
  WORDS_GAP,
} from './live-pill-moves'
import { ChangingWords, ProgressRing } from './live-pill-parts'
import {
  type LivePillLayout,
  readPillHeight,
  readPillWidth,
  readWordsRoom,
} from './live-pill-size'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

export interface LivePillProps {
  title: string
  description?: string
  leading?: ReactNode
  trailing?: ReactNode
  progress?: number
  color?: ColorToken | string
  layout?: LivePillLayout
  children?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  words?: SomeWords<LivePillWords>
  numberEffect?: NumberEffect
  style?: StyleProp<ViewStyle>
}

interface LivePillWords {
  details: string
  progress: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    livePill: LivePillWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  details: 'Details',
  progress: 'Progress',
}

// The measures of the look that the size of the pill is counted from.
export interface LivePillMeasures {
  widestCard: number
  // Before and after words that have no mark beside them.
  plainEdge: number
  // Before a mark, and after the ring.
  markEdge: number
}

interface LivePillFrameProps {
  pill: LivePillProps
  measures: LivePillMeasures
  style: StyleProp<ViewStyle>
  shellStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface LivePillBoxProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface LivePillWordsProps {
  textStyle: StyleProp<TextStyle>
}

const PRESSED_SCALE = 0.96

function useLivePill(pill: LivePillProps, measures: LivePillMeasures) {
  const {
    description,
    leading,
    trailing,
    progress,
    layout = 'resting',
    children,
    open,
    defaultOpen = false,
    onOpenChange,
    words: passedWords,
  } = pill
  const words = useWords('livePill', englishWords, passedWords)
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const { isOpen: isAskedOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const hasDetails = children != null
  const hasDescription = description != null
  const hasTrailing = trailing != null || progress != null
  const isOpen = isAskedOpen && hasDetails
  const showsStatus = isOpen || layout == 'compact'

  const { width: frameWidth, rememberWidth: rememberFrame } = useMeasuredWidth()
  const { width: startWidth, rememberWidth: rememberStart } = useMeasuredWidth()
  const { width: trailingWidth, rememberWidth: rememberTrailing } =
    useMeasuredWidth()
  const [titleWidth, setTitleWidth] = useState(0)
  const [descriptionWidth, setDescriptionWidth] = useState(0)
  const [detailsHeight, setDetailsHeight] = useState(0)

  // The first drawing takes its size from its words, so a page made on a server
  // is right before any code runs. From then on the springs hold the size.
  const [isHeldBySprings, setIsHeldBySprings] = useState(false)
  const [movement] = useState(function createMovement() {
    return {
      width: new Animated.Value(0),
      height: new Animated.Value(0),
      openness: new Animated.Value(Number(isOpen)),
      status: new Animated.Value(Number(showsStatus)),
      press: new Animated.Value(1),
    }
  })

  const isMeasured =
    frameWidth > 0 &&
    startWidth > 0 &&
    titleWidth > 0 &&
    (hasDescription == false || descriptionWidth > 0) &&
    (hasTrailing == false || trailingWidth > 0) &&
    (hasDetails == false || detailsHeight > 0)

  const cardWidth = Math.min(frameWidth, measures.widestCard)
  const endWidth = pickEndWidth(hasTrailing, trailingWidth, measures)
  const pillParts = {
    startWidth,
    titleWidth,
    descriptionWidth: pickDescriptionWidth(hasDescription, descriptionWidth),
    endWidth,
  }
  const pillSize = {
    layout,
    isOpen,
    cardWidth,
    closedHeight: design.controlHeightLarge,
    headerHeight: design.controlHeightLarge + HEADER_DROP + HEADER_DROP,
    detailsHeight,
    wordsGap: WORDS_GAP,
    plainEdge: measures.plainEdge,
  }
  const nextWidth = readPillWidth(pillParts, pillSize)
  const nextHeight = readPillHeight(pillSize)

  useEffect(
    function handOverToSprings() {
      if (isMeasured == false || isHeldBySprings) {
        return undefined
      }

      movement.width.setValue(nextWidth)
      movement.height.setValue(nextHeight)

      const nextFrame = requestAnimationFrame(function holdSize() {
        setIsHeldBySprings(true)
      })

      return function stopHandingOver() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isMeasured, isHeldBySprings, movement, nextWidth, nextHeight],
  )

  useEffect(
    function growOrShrink() {
      if (isMeasured == false || isHeldBySprings == false) {
        return
      }

      const move = { isGrowing: isOpen, isMotionReduced }

      springTo(movement.width, { ...move, toValue: nextWidth })
      springTo(movement.height, { ...move, toValue: nextHeight })
    },
    [
      isMeasured,
      isHeldBySprings,
      isOpen,
      isMotionReduced,
      movement,
      nextWidth,
      nextHeight,
    ],
  )

  useEffect(
    function moveContent() {
      const move = { isGrowing: isOpen, isMotionReduced }

      springTo(movement.openness, { ...move, toValue: Number(isOpen) })
      springTo(movement.status, { ...move, toValue: Number(showsStatus) })
    },
    [isOpen, showsStatus, isMotionReduced, movement],
  )

  function toggleOpen() {
    changeOpen(isOpen == false)
  }

  function sinkUnderFinger() {
    springTo(movement.press, {
      toValue: PRESSED_SCALE,
      isGrowing: false,
      isMotionReduced,
    })
  }

  function riseAgain() {
    springTo(movement.press, { toValue: 1, isGrowing: true, isMotionReduced })
  }

  function rememberDetails(event: LayoutChangeEvent) {
    setDetailsHeight(event.nativeEvent.layout.height)
  }

  const isFirstOpen = isHeldBySprings == false && isOpen
  const isFirstClosed = isHeldBySprings == false && isOpen == false
  const isFirstCompact = isFirstClosed && layout == 'compact'
  const isFirstResting = isFirstClosed && layout == 'resting'
  const startShift = pickStartShift(leading != null, measures)

  const moves = describeMoves({
    openness: movement.openness,
    status: movement.status,
    titleWidth,
    hasDescription,
    startShift,
    isRightToLeft,
  })

  return {
    pill,
    measures,
    words,
    movement,
    moves,
    hasDetails,
    hasDescription,
    hasTrailing,
    isOpen,
    showsStatus,
    isHeldBySprings,
    isFirstOpen,
    isFirstCompact,
    isFirstResting,
    cardWidth,
    startWidth,
    endWidth,
    headerHeight: pillSize.headerHeight,
    setTitleWidth,
    setDescriptionWidth,
    rememberFrame,
    rememberStart,
    rememberTrailing,
    rememberDetails,
    toggleOpen,
    sinkUnderFinger,
    riseAgain,
  }
}

const SharedLivePill = createContext<ReturnType<typeof useLivePill> | null>(
  null,
)

// Escape gives the focus back to the press area.
const SharedPressArea = createContext<RefObject<ComponentRef<
  typeof View
> | null> | null>(null)

function useSharedLivePill() {
  const livePill = useContext(SharedLivePill)

  if (livePill == null) {
    throw new Error('The parts of a LivePill must sit inside it')
  }

  return livePill
}

// Holds the pill, sinks under a finger and closes with Escape.
export function LivePillFrame({
  pill,
  measures,
  style,
  shellStyle,
  children,
}: LivePillFrameProps) {
  const livePill = useLivePill(pill, measures)
  const pressArea = useRef<ComponentRef<typeof View>>(null)

  function closeWithEscape(event: KeyDownEvent) {
    if (event.nativeEvent.key != 'Escape' || livePill.isOpen == false) {
      return
    }

    livePill.toggleOpen()
    pressArea.current?.focus()
  }

  return (
    <View
      onKeyDown={closeWithEscape}
      onLayout={livePill.rememberFrame}
      pointerEvents="box-none"
      style={[style, pill.style]}
    >
      <Animated.View
        style={[
          shellStyle,
          livePill.isFirstOpen && [
            styles.fullWidth,
            { maxWidth: measures.widestCard },
          ],
          { transform: [{ scale: livePill.movement.press }] },
        ]}
      >
        <SharedPressArea value={pressArea}>
          <SharedLivePill value={livePill}>{children}</SharedLivePill>
        </SharedPressArea>
      </Animated.View>
    </View>
  )
}

// Opens and closes the card. Only there when it has something to show.
export function LivePillPress({ style }: { style: StyleProp<ViewStyle> }) {
  const livePill = useSharedLivePill()
  const pressArea = useContext(SharedPressArea)

  if (livePill.hasDetails == false) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={livePill.words.details}
      accessibilityRole="button"
      aria-expanded={livePill.isOpen}
      onPress={livePill.toggleOpen}
      onPressIn={livePill.sinkUnderFinger}
      onPressOut={livePill.riseAgain}
      ref={pressArea}
      style={style}
    />
  )
}

// Grows and shrinks between the closed pill and the open card.
export function LivePillBody({ style, children }: LivePillBoxProps) {
  const { isHeldBySprings, movement } = useSharedLivePill()

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        style,
        isHeldBySprings && {
          width: movement.width,
          height: movement.height,
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}

export function LivePillHeader({ style, children }: LivePillBoxProps) {
  const { moves } = useSharedLivePill()

  return (
    <Animated.View pointerEvents="none" style={[style, moves.header]}>
      {children}
    </Animated.View>
  )
}

// The place of the mark at the start.
export function LivePillStart({ style, children }: LivePillBoxProps) {
  const { moves, rememberStart } = useSharedLivePill()

  return (
    <Animated.View onLayout={rememberStart} style={moves.start}>
      <View style={style}>{children}</View>
    </Animated.View>
  )
}

export function LivePillWords({ style, children }: LivePillBoxProps) {
  const livePill = useSharedLivePill()
  const { isFirstCompact, hasTrailing, isHeldBySprings, measures } = livePill
  const heldRoom = readWordsRoom({
    cardWidth: livePill.cardWidth,
    startWidth: livePill.startWidth,
    endWidth: livePill.endWidth,
  })

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[
        style,
        (isFirstCompact && hasTrailing) == false && {
          marginEnd: measures.plainEdge,
        },
        livePill.isFirstOpen && styles.stackedWords,
        isHeldBySprings && [styles.heldWords, { width: heldRoom }],
        livePill.moves.start,
      ]}
    >
      {children}
    </Animated.View>
  )
}

export function LivePillTitle({ textStyle }: LivePillWordsProps) {
  const { pill, moves, isFirstOpen, setTitleWidth } = useSharedLivePill()

  return (
    <Animated.View
      style={[styles.wordsPart, moves.title, isFirstOpen && styles.standsStill]}
    >
      <ChangingWords
        numberEffect={pill.numberEffect}
        onWidthChange={setTitleWidth}
        textStyle={textStyle}
        words={pill.title}
      />
    </Animated.View>
  )
}

export function LivePillDescription({ textStyle }: LivePillWordsProps) {
  const livePill = useSharedLivePill()
  const { description, numberEffect } = livePill.pill

  if (description == null) {
    return null
  }

  return (
    <Animated.View
      aria-hidden={livePill.showsStatus == false}
      style={[
        styles.wordsPart,
        livePill.isHeldBySprings && styles.heldDescription,
        livePill.isFirstResting && styles.takesNoRoom,
        livePill.moves.description,
        livePill.isFirstOpen && styles.standsStill,
      ]}
    >
      <ChangingWords
        numberEffect={numberEffect}
        onWidthChange={livePill.setDescriptionWidth}
        textStyle={textStyle}
        words={description}
      />
    </Animated.View>
  )
}

// Your own content at the end, or else the ring that shows the progress.
export function LivePillTrailing({ style }: { style: StyleProp<ViewStyle> }) {
  const livePill = useSharedLivePill()
  const { trailing, progress, color } = livePill.pill

  if (livePill.hasTrailing == false) {
    return null
  }

  return (
    <Animated.View
      aria-hidden={livePill.showsStatus == false}
      onLayout={livePill.rememberTrailing}
      style={[
        style,
        livePill.isFirstCompact == false && styles.trailingAtEnd,
        livePill.moves.trailing,
      ]}
    >
      {trailing}

      {trailing == null && progress != null && (
        <ProgressRing
          color={color}
          label={livePill.words.progress}
          progress={progress}
        />
      )}
    </Animated.View>
  )
}

export function LivePillDetails({ style, children }: LivePillBoxProps) {
  const livePill = useSharedLivePill()
  const { isOpen, isFirstOpen, cardWidth } = livePill

  if (livePill.hasDetails == false) {
    return null
  }

  const detailsPlace = { width: cardWidth, marginLeft: -cardWidth / 2 }

  return (
    <Animated.View
      aria-hidden={isOpen == false}
      inert={isOpen == false}
      onLayout={livePill.rememberDetails}
      pointerEvents={pickPointerEvents(isOpen)}
      style={[
        style,
        isFirstOpen && { marginTop: HEADER_DROP + HEADER_DROP },
        isFirstOpen == false && styles.detailsUnderHeader,
        isFirstOpen == false && { top: livePill.headerHeight },
        isFirstOpen == false && detailsPlace,
        livePill.moves.details,
      ]}
    >
      {children}
    </Animated.View>
  )
}

function useMeasuredWidth() {
  const [width, setWidth] = useState(0)

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return { width, rememberWidth }
}

function pickStartShift(
  hasLeading: boolean,
  measures: LivePillMeasures,
): number {
  if (hasLeading) {
    return CARD_SHIFT
  }

  return measures.markEdge + CARD_SHIFT - measures.plainEdge
}

function pickEndWidth(
  hasTrailing: boolean,
  trailingWidth: number,
  measures: LivePillMeasures,
): number {
  if (hasTrailing) {
    return trailingWidth
  }

  return measures.plainEdge
}

// The last width stays behind when an app takes its description away.
function pickDescriptionWidth(hasDescription: boolean, lastWidth: number) {
  if (hasDescription) {
    return lastWidth
  }

  return 0
}

function pickPointerEvents(isOpen: boolean): 'auto' | 'none' {
  if (isOpen) {
    return 'auto'
  }

  return 'none'
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  heldWords: {
    flexShrink: 0,
  },
  // Before anything is measured, the open card stacks its words by itself.
  stackedWords: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 0,
  },
  standsStill: {
    transform: [{ translateY: 0 }],
  },
  wordsPart: {
    flexShrink: 1,
  },
  // A long title gives way first: "3 of 8" cut short says nothing.
  heldDescription: {
    flexShrink: 0,
    maxWidth: '60%',
  },
  takesNoRoom: {
    position: 'absolute',
  },
  trailingAtEnd: {
    position: 'absolute',
    end: 0,
  },
  detailsUnderHeader: {
    position: 'absolute',
    left: '50%',
  },
})
