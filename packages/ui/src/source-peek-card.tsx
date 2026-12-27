import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  I18nManager,
  type LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  type PressableInstance,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { type Direction, useDirection } from './direction'
import { ChevronLeftMark, ChevronRightMark } from './marks'
import { canUseNativeDriver } from './native-driver'
import {
  followDismissals,
  holdFocusInCard,
  raiseAboveThePage,
} from './source-peek-page'
import {
  type PeekPlace,
  placeCard,
  readCardWidth,
  splitQuote,
} from './source-peek-rules'
import { useModalSize } from './status-bar-height'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

export interface PeekSource {
  id: string
  site: string
  title: string
  quote: string
  markedWords?: string
  date: string
  url?: string
}

interface PeekWords {
  openLabel: string
  closeLabel: string
  previousLabel: string
  nextLabel: string
}

interface SourcePeekCardProps {
  chip: PeekPlace
  label: string
  open: boolean
  sources: PeekSource[]
  words: PeekWords
  number: RefObject<PressableInstance | null>
  pinned: boolean
  onClose: () => void
  onClosed: () => void
  onPointerEnter: () => void
  onPointerLeave: () => void
  onSourcePress: (source: PeekSource) => void
}

interface PeekLayerProps {
  label: string
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

interface PeekPagesProps {
  sources: PeekSource[]
  width: number
  words: PeekWords
  onSourcePress: (source: PeekSource) => void
}

interface PeekPageProps {
  source: PeekSource
  shown: boolean
  width: number
  openLabel: string
  onSourcePress: (source: PeekSource) => void
}

interface PagerProps {
  pageCount: number
  shownPage: number
  words: PeekWords
  onPageChange: (page: number) => void
}

interface PageArrowProps {
  label: string
  pointsRight: boolean
  disabled: boolean
  onPress: () => void
}

interface MarkedQuoteProps {
  quote: string
  markedWords: string | undefined
  shown: boolean
}

interface GrowthRequest {
  growth: Animated.Value
  chip: PeekPlace
  card: PeekPlace
  cardRadius: number
}

export function SourcePeekCard({
  chip,
  label,
  open: isOpen,
  sources,
  words,
  number,
  pinned: isPinned,
  onClose,
  onClosed,
  onPointerEnter,
  onPointerLeave,
  onSourcePress,
}: SourcePeekCardProps) {
  const cardView = useRef<ViewInstance | null>(null)
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const screen = useModalSize()
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const [pagesHeight, setPagesHeight] = useState(0)

  const [growth] = useState(function createGrowth() {
    return new Animated.Value(0)
  })

  const isMeasured = pagesHeight > 0
  const cardHeight = pagesHeight + EDGE_WIDTH * 2
  const card = placeCard({ chip, cardHeight, screen })
  const pagesWidth = readCardWidth(screen.width) - EDGE_WIDTH * 2
  const contentDirection = pickDirection(isRightToLeft)

  const tellGone = useEffectEvent(onClosed)

  useEffect(
    function growOrShrink() {
      if (isOpen == false) {
        const shrinking = shrinkIntoChip(growth, isMotionReduced)

        shrinking.start(function finishClosing({ finished }) {
          if (finished) {
            tellGone()
          }
        })

        return
      }

      if (isMeasured) {
        growOutOfChip(growth, isMotionReduced).start()
      }
    },
    [growth, isMeasured, isMotionReduced, isOpen],
  )

  useEffect(
    function holdFocusWhilePinned() {
      if (
        isPinned == false ||
        cardView.current == null ||
        number.current == null
      ) {
        return
      }

      return holdFocusInCard({
        card: cardView.current,
        number: number.current,
      })
    },
    [isPinned, number],
  )

  const closeCard = useEffectEvent(onClose)

  useEffect(
    function closeWhenDismissed() {
      if (
        isOpen == false ||
        cardView.current == null ||
        number.current == null
      ) {
        return
      }

      return followDismissals({
        card: cardView.current,
        number: number.current,
        isPinned,
        onClose: closeCard,
      })
    },
    [isOpen, isPinned, number],
  )

  function rememberPagesHeight(event: LayoutChangeEvent) {
    setPagesHeight(event.nativeEvent.layout.height)
  }

  return (
    <PeekLayer closeLabel={words.closeLabel} label={label} onClose={onClose}>
      <Animated.View
        accessibilityLabel={label}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        ref={cardView}
        role={pickCardRole(isPinned)}
        style={[
          looks.card,
          describeGrowth({
            growth,
            chip,
            card,
            cardRadius: theme.radiusPanel,
          }),
        ]}
        tabIndex={-1}
      >
        <Animated.View
          dir={contentDirection}
          onLayout={rememberPagesHeight}
          style={[
            looks.pagesPlace,
            {
              width: pagesWidth,
              opacity: fadeInLate(growth),
            },
            describeNativeDirection(contentDirection),
          ]}
        >
          <PeekPages
            onSourcePress={onSourcePress}
            sources={sources}
            width={pagesWidth}
            words={words}
          />
        </Animated.View>

        <Animated.View
          style={[looks.chipColor, { opacity: fadeOutEarly(growth) }]}
        />
      </Animated.View>
    </PeekLayer>
  )
}

function PeekLayer({ label, closeLabel, onClose, children }: PeekLayerProps) {
  const looks = useLooks(describeLooks)

  if (Platform.OS == 'web') {
    return <View ref={raiseWhenDrawn}>{children}</View>
  }

  return (
    <Modal
      accessibilityLabel={label}
      animationType="none"
      navigationBarTranslucent
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible
    >
      <View style={[looks.stage, describeNativeDirection('ltr')]}>
        <Pressable
          accessibilityLabel={closeLabel}
          accessibilityRole="button"
          onPress={onClose}
          style={looks.stage}
        />
        {children}
      </View>
    </Modal>
  )
}

function PeekPages({ sources, width, words, onSourcePress }: PeekPagesProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const [shownPage, setShownPage] = useState(0)

  const [turning] = useState(function createTurning() {
    return new Animated.Value(0)
  })

  function showPage(page: number) {
    setShownPage(page)

    const turn = Animated.timing(turning, {
      toValue: page,
      duration: pickMotionMilliseconds(isMotionReduced, TURN_MILLISECONDS),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: canUseNativeDriver(),
    })

    turn.start()
  }

  const translateX = turning.interpolate({
    inputRange: [0, 1],
    outputRange: [0, pickPageStep(width, isRightToLeft)],
  })

  return (
    <View>
      <Animated.View style={[looks.pages, { transform: [{ translateX }] }]}>
        {sources.map(function drawPage(source, page) {
          return (
            <PeekPage
              key={source.id}
              onSourcePress={onSourcePress}
              openLabel={words.openLabel}
              shown={page == shownPage}
              source={source}
              width={width}
            />
          )
        })}
      </Animated.View>

      {sources.length > 1 && (
        <Pager
          onPageChange={showPage}
          pageCount={sources.length}
          shownPage={shownPage}
          words={words}
        />
      )}
    </View>
  )
}

function PeekPage({
  source,
  shown: isShown,
  width,
  openLabel,
  onSourcePress,
}: PeekPageProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()

  function handleOpenPress() {
    onSourcePress(source)
  }

  return (
    <View
      aria-hidden={isShown == false}
      inert={isShown == false}
      style={[looks.page, { width }]}
    >
      <View style={looks.site}>
        <View aria-hidden={true} style={looks.siteMark}>
          <Text style={looks.siteLetter}>{source.site.slice(0, 1)}</Text>
        </View>
        <Text numberOfLines={1} style={looks.siteName}>
          {source.site}
        </Text>
      </View>

      <MarkedQuote
        markedWords={source.markedWords}
        quote={source.quote}
        shown={isShown}
      />

      <View style={looks.foot}>
        <View style={looks.origin}>
          <Text numberOfLines={2} style={looks.title}>
            {source.title}
          </Text>
          <Text style={looks.date}>{source.date}</Text>
        </View>

        <Pressable
          accessibilityLabel={`${openLabel}, ${source.title}`}
          accessibilityRole="link"
          hitSlop={8}
          onPress={handleOpenPress}
          style={looks.openLink}
        >
          <Text style={looks.openWords}>{openLabel}</Text>
          <View style={isRightToLeft && looks.mirrored}>
            <Svg fill="none" height={14} viewBox="0 0 24 24" width={14}>
              <Path
                d="M7 17 17 7M8.5 7H17v8.5"
                stroke={theme.primaryInk}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.2}
              />
            </Svg>
          </View>
        </Pressable>
      </View>
    </View>
  )
}

// A marker pen runs over the words once the page has come to rest.
function MarkedQuote({ quote, markedWords, shown: isShown }: MarkedQuoteProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [markedLength, setMarkedLength] = useState(0)
  const { before, marked, after } = splitQuote(quote, markedWords)
  const fullLength = marked.length

  useEffect(
    function drawMarker() {
      if (isShown == false) {
        return
      }

      const pen = new Animated.Value(0)

      pen.addListener(function followPen({ value }) {
        setMarkedLength(Math.round(value))
      })

      const drawing = Animated.timing(pen, {
        toValue: fullLength,
        delay: pickMotionMilliseconds(isMotionReduced, PEN_DELAY_MILLISECONDS),
        duration: pickMotionMilliseconds(isMotionReduced, PEN_MILLISECONDS),
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      })

      drawing.start()

      return function liftPen() {
        drawing.stop()
        pen.removeAllListeners()
        setMarkedLength(0)
      }
    },
    [fullLength, isMotionReduced, isShown],
  )

  return (
    <Text style={looks.quote}>
      {before}
      <Text style={looks.markedWords}>
        <Text style={looks.marker}>{marked.slice(0, markedLength)}</Text>
        {marked.slice(markedLength)}
      </Text>
      {after}
    </Text>
  )
}

function Pager({ pageCount, shownPage, words, onPageChange }: PagerProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()

  function showPrevious() {
    onPageChange(shownPage - 1)
  }

  function showNext() {
    onPageChange(shownPage + 1)
  }

  return (
    <View style={looks.pager}>
      <Text accessibilityLiveRegion="polite" style={looks.pageCount}>
        {`${shownPage + 1} / ${pageCount}`}
      </Text>
      <PageArrow
        disabled={shownPage == 0}
        label={words.previousLabel}
        onPress={showPrevious}
        pointsRight={isRightToLeft}
      />
      <PageArrow
        disabled={shownPage == pageCount - 1}
        label={words.nextLabel}
        onPress={showNext}
        pointsRight={isRightToLeft == false}
      />
    </View>
  )
}

function PageArrow({
  label,
  pointsRight,
  disabled: isDisabled,
  onPress,
}: PageArrowProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      hitSlop={ARROW_TOUCH_MARGIN}
      onPress={onPress}
      style={[looks.arrow, isDisabled && looks.arrowAtEnd]}
    >
      {pointsRight && <ChevronRightMark />}
      {pointsRight == false && <ChevronLeftMark />}
    </Pressable>
  )
}

const EDGE_WIDTH = 1
const SHRINK_MILLISECONDS = 190
const TURN_MILLISECONDS = 340
const PEN_DELAY_MILLISECONDS = 260
const PEN_MILLISECONDS = 460
const ARROW_SIDE = 26
const ARROW_TOUCH_MARGIN = { top: 10, bottom: 10, left: 2, right: 2 }

// The yellow of a real marker pen. It is see-through, so words stay readable on
// a light and on a dark card.
const MARKER_YELLOW = 'rgba(255, 210, 30, 0.42)'

function growOutOfChip(growth: Animated.Value, isMotionReduced: boolean) {
  if (isMotionReduced) {
    return Animated.timing(growth, {
      toValue: 1,
      duration: 0,
      useNativeDriver: false,
    })
  }

  return Animated.spring(growth, {
    toValue: 1,
    stiffness: 290,
    damping: 27,
    mass: 1,
    useNativeDriver: false,
  })
}

function shrinkIntoChip(growth: Animated.Value, isMotionReduced: boolean) {
  return Animated.timing(growth, {
    toValue: 0,
    duration: pickMotionMilliseconds(isMotionReduced, SHRINK_MILLISECONDS),
    easing: Easing.inOut(Easing.cubic),
    useNativeDriver: false,
  })
}

// The card's own box grows, not a scaled picture of it, so its corners and its
// words are never stretched.
function describeGrowth({ growth, chip, card, cardRadius }: GrowthRequest) {
  function growFrom(chipLength: number, cardLength: number) {
    return growth.interpolate({
      inputRange: [0, 1],
      outputRange: [chipLength, cardLength],
    })
  }

  const opacity = growth.interpolate({
    inputRange: [0, 0.08],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  return {
    left: growFrom(chip.left, card.left),
    top: growFrom(chip.top, card.top),
    width: growFrom(chip.width, card.width),
    height: growFrom(chip.height, card.height),
    borderRadius: growFrom(chip.height / 2, cardRadius),
    opacity,
    // The keyboard always lands on the card first, so a ring says nothing. Set
    // here, so that a page-wide focus style on the web cannot bring it back.
    outlineWidth: 0,
  }
}

function fadeInLate(growth: Animated.Value) {
  return growth.interpolate({
    inputRange: [0.4, 0.9],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })
}

function fadeOutEarly(growth: Animated.Value) {
  return growth.interpolate({
    inputRange: [0, 0.4],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })
}

function pickPageStep(width: number, isRightToLeft: boolean): number {
  if (isRightToLeft) {
    return width
  }

  return -width
}

function raiseWhenDrawn(layer: ViewInstance | null) {
  if (layer != null) {
    raiseAboveThePage(layer)
  }
}

function pickCardRole(isPinned: boolean): 'dialog' | 'group' {
  if (isPinned) {
    return 'dialog'
  }

  return 'group'
}

function pickDirection(isRightToLeft: boolean): Direction {
  if (isRightToLeft) {
    return 'rtl'
  }

  return 'ltr'
}

// Places are measured from the left. A phone in a right-to-left language would
// count them from the right, so the stage is told which way it runs. The web
// has `dir` for this.
function describeNativeDirection(direction: Direction): ViewStyle {
  if (Platform.OS == 'web') {
    return {}
  }

  return { direction }
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(theme: Theme) {
  // On the web, words inside a sentence borrow its font, and the card stands in
  // one. A headline's or a code font would not suit it.
  const font = Platform.select({ web: { fontFamily: 'System' } })

  const looks = StyleSheet.create({
    stage: {
      ...StyleSheet.absoluteFill,
    },
    card: {
      position: 'absolute',
      overflow: 'hidden',
      borderWidth: EDGE_WIDTH,
      borderColor: theme.border,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
      boxShadow: theme.panelShadow,
    },
    chipColor: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.secondary,
      pointerEvents: 'none',
    },
    pagesPlace: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    pages: {
      flexDirection: 'row',
    },
    page: {
      gap: 12,
      padding: 16,
    },
    site: {
      minHeight: ARROW_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingEnd: ARROW_SIDE * 2 + 44,
    },
    siteMark: {
      width: 22,
      height: 22,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Math.min(theme.radiusMedium, 6),
      backgroundColor: theme.primary,
    },
    siteLetter: {
      ...font,
      color: theme.primaryForeground,
      fontSize: 12,
      fontWeight: '700',
      lineHeight: 22,
    },
    siteName: {
      ...font,
      flexShrink: 1,
      color: theme.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    quote: {
      ...font,
      color: theme.mutedForeground,
      fontSize: 16,
      fontWeight: '400',
      letterSpacing: -0.1,
      lineHeight: 25,
    },
    markedWords: {
      color: theme.foreground,
    },
    marker: {
      borderRadius: 3,
      backgroundColor: MARKER_YELLOW,
    },
    foot: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 16,
      marginTop: 'auto',
    },
    origin: {
      flex: 1,
      gap: 2,
    },
    title: {
      ...font,
      color: theme.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    date: {
      ...font,
      color: theme.mutedForeground,
      fontSize: 12,
      fontWeight: '400',
      lineHeight: 17,
    },
    openLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    openWords: {
      ...font,
      color: theme.primaryInk,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 17,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    pager: {
      position: 'absolute',
      top: 16,
      end: 10,
      flexDirection: 'row',
      alignItems: 'center',
    },
    pageCount: {
      ...font,
      marginEnd: 4,
      color: theme.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      fontWeight: '400',
      lineHeight: 18,
      writingDirection: 'ltr',
    },
    arrow: {
      width: ARROW_SIDE,
      height: ARROW_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
    },
    arrowAtEnd: {
      opacity: 0.3,
    },
  })

  return looks
}

prepareLooks(describeLooks)
