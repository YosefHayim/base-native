import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { ColorToken, Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useReducedMotion } from '../hooks/use-reduced-motion'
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

interface LivePillProps {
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
  detailsLabel?: string
  progressLabel?: string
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

export function LivePill({
  title,
  description,
  leading,
  trailing,
  progress,
  color,
  layout = 'resting',
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  detailsLabel,
  progressLabel,
  numberEffect,
  style,
}: LivePillProps) {
  const words = useWords('livePill', englishWords, {
    details: detailsLabel,
    progress: progressLabel,
  })
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useIsRightToLeft()
  const pressArea = useRef<ComponentRef<typeof View>>(null)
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

  const cardWidth = Math.min(frameWidth, WIDEST_CARD)
  const endWidth = pickEndWidth(hasTrailing, trailingWidth)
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
    headerHeight: readHeaderHeight(design),
    detailsHeight,
    wordsGap: WORDS_GAP,
    plainEdge: PLAIN_EDGE,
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

  function closeWithEscape(event: KeyDownEvent) {
    if (event.nativeEvent.key != 'Escape' || isOpen == false) {
      return
    }

    changeOpen(false)
    pressArea.current?.focus()
  }

  function rememberDetails(event: LayoutChangeEvent) {
    setDetailsHeight(event.nativeEvent.layout.height)
  }

  const isFirstOpen = isHeldBySprings == false && isOpen
  const isFirstClosed = isHeldBySprings == false && isOpen == false
  const isFirstCompact = isFirstClosed && layout == 'compact'
  const isFirstResting = isFirstClosed && layout == 'resting'

  const moves = describeMoves({
    openness: movement.openness,
    status: movement.status,
    titleWidth,
    hasDescription,
    startShift: pickStartShift(leading != null),
    isRightToLeft,
  })

  const heldSize = { width: movement.width, height: movement.height }
  const heldWords = {
    width: readWordsRoom({ cardWidth, startWidth, endWidth }),
    flexShrink: 0,
  }
  const detailsPlace = { width: cardWidth, marginLeft: -cardWidth / 2 }

  return (
    <View
      onKeyDown={closeWithEscape}
      onLayout={rememberFrame}
      pointerEvents="box-none"
      style={[looks.frame, style]}
    >
      <Animated.View
        style={[
          looks.shell,
          isFirstOpen && looks.firstOpenShell,
          { transform: [{ scale: movement.press }] },
        ]}
      >
        {hasDetails && (
          <Pressable
            accessibilityLabel={words.details}
            accessibilityRole="button"
            aria-expanded={isOpen}
            onPress={toggleOpen}
            onPressIn={sinkUnderFinger}
            onPressOut={riseAgain}
            ref={pressArea}
            style={looks.pressArea}
          />
        )}

        <Animated.View
          pointerEvents="box-none"
          style={[looks.pill, isHeldBySprings && heldSize]}
        >
          <Animated.View
            pointerEvents="none"
            style={[looks.header, moves.header]}
          >
            <Animated.View onLayout={rememberStart} style={moves.start}>
              <View style={[looks.start, leading == null && looks.plainStart]}>
                {leading}
              </View>
            </Animated.View>

            <Animated.View
              accessibilityLiveRegion="polite"
              style={[
                looks.words,
                (isFirstCompact && hasTrailing) == false && looks.plainEnd,
                isFirstOpen && looks.stackedWords,
                isHeldBySprings && heldWords,
                moves.start,
              ]}
            >
              <Animated.View
                style={[
                  looks.wordsPart,
                  moves.title,
                  isFirstOpen && looks.standsStill,
                ]}
              >
                <ChangingWords
                  numberEffect={numberEffect}
                  onWidthChange={setTitleWidth}
                  textStyle={looks.title}
                  words={title}
                />
              </Animated.View>

              {hasDescription && (
                <Animated.View
                  aria-hidden={showsStatus == false}
                  style={[
                    looks.wordsPart,
                    isHeldBySprings && looks.heldDescription,
                    isFirstResting && looks.takesNoRoom,
                    moves.description,
                    isFirstOpen && looks.standsStill,
                  ]}
                >
                  <ChangingWords
                    numberEffect={numberEffect}
                    onWidthChange={setDescriptionWidth}
                    textStyle={looks.description}
                    words={description}
                  />
                </Animated.View>
              )}
            </Animated.View>

            {hasTrailing && (
              <Animated.View
                aria-hidden={showsStatus == false}
                onLayout={rememberTrailing}
                style={[
                  looks.trailing,
                  isFirstCompact == false && looks.trailingAtEnd,
                  moves.trailing,
                ]}
              >
                {trailing}

                {trailing == null && progress != null && (
                  <ProgressRing
                    color={color}
                    label={words.progress}
                    progress={progress}
                  />
                )}
              </Animated.View>
            )}
          </Animated.View>

          {hasDetails && (
            <Animated.View
              aria-hidden={isOpen == false}
              inert={isOpen == false}
              onLayout={rememberDetails}
              pointerEvents={pickPointerEvents(isOpen)}
              style={[
                looks.details,
                isFirstOpen && looks.firstOpenDetails,
                isFirstOpen == false && looks.detailsUnderHeader,
                isFirstOpen == false && detailsPlace,
                moves.details,
              ]}
            >
              {children}
            </Animated.View>
          )}

          <View pointerEvents="none" style={looks.rim} />
        </Animated.View>
      </Animated.View>
    </View>
  )
}

const WIDEST_CARD = 360
const PLAIN_EDGE = 16
const MARK_EDGE = 10
const CARD_EDGE = MARK_EDGE + CARD_SHIFT
const PRESSED_SCALE = 0.96

function useMeasuredWidth() {
  const [width, setWidth] = useState(0)

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return { width, rememberWidth }
}

function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function pickStartShift(hasLeading: boolean): number {
  if (hasLeading) {
    return CARD_SHIFT
  }

  return CARD_EDGE - PLAIN_EDGE
}

function pickEndWidth(hasTrailing: boolean, trailingWidth: number): number {
  if (hasTrailing) {
    return trailingWidth
  }

  return PLAIN_EDGE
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

function readHeaderHeight(design: Design): number {
  return design.controlHeightLarge + HEADER_DROP + HEADER_DROP
}

function describeLooks(design: Design) {
  // Larger than half of the closed height, so the closed pill is a capsule and
  // the open one a card, with one corner all the way between them.
  const corner = design.radiusExtraLarge + 12

  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      alignItems: 'center',
    },
    shell: {
      maxWidth: '100%',
      borderRadius: corner,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    firstOpenShell: {
      width: '100%',
      maxWidth: WIDEST_CARD,
    },
    // It lies under the pill, whose header lets presses through.
    pressArea: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: corner,
      borderCurve: 'continuous',
    },
    pill: {
      overflow: 'hidden',
      borderRadius: corner,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
    },
    // A lighter edge, so the pill keeps its shape on a dark screen.
    rim: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderWidth: 1,
      borderColor: design.viewerControl,
      borderRadius: corner,
      borderCurve: 'continuous',
    },
    header: {
      height: design.controlHeightLarge,
      flexDirection: 'row',
      alignItems: 'center',
    },
    start: {
      paddingStart: MARK_EDGE,
      paddingEnd: 8,
    },
    plainStart: {
      paddingStart: PLAIN_EDGE,
      paddingEnd: 0,
    },
    words: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: WORDS_GAP,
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
    plainEnd: {
      marginEnd: PLAIN_EDGE,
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
    title: {
      color: design.viewerInk,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 20,
    },
    description: {
      color: design.viewerInk,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.1,
      lineHeight: 20,
    },
    trailing: {
      paddingHorizontal: MARK_EDGE,
    },
    trailingAtEnd: {
      position: 'absolute',
      end: 0,
    },
    details: {
      paddingHorizontal: CARD_EDGE,
      paddingBottom: CARD_EDGE,
    },
    detailsUnderHeader: {
      position: 'absolute',
      top: readHeaderHeight(design),
      left: '50%',
    },
    firstOpenDetails: {
      marginTop: HEADER_DROP + HEADER_DROP,
    },
  })

  return looks
}

prepareLooks(describeLooks)
