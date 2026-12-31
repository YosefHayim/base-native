// How a feature tour works. How it looks is in feature-tour.tsx.
import {
  type ComponentRef,
  type ComponentType,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  Animated,
  I18nManager,
  type LayoutChangeEvent,
  Modal,
  Platform,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useDirection } from '../design/direction'
import type { SomeWords } from '../design/language'
import { keepBetween } from '../device/keep-between'
import { readStatusBarHeight } from '../device/status-bar-height'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import {
  bringTargetIntoView,
  followPageMoves,
  keepReaderOnCard,
  moveReaderToCard,
} from './feature-tour-page'
import {
  englishFeatureTourWords,
  type FeatureTourWords,
} from './feature-tour-words'

export interface FeatureTourStep {
  target: RefObject<ViewInstance | null>
  title: string
  text: string
}

export interface FeatureTourProps {
  steps: readonly FeatureTourStep[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  step?: number
  defaultStep?: number
  onStepChange?: (nextStep: number) => void
  words?: SomeWords<FeatureTourWords>
  style?: StyleProp<ViewStyle>
}

// What the card of one step shows and can do.
export interface TourCardProps {
  title: string
  text: string
  progress: string
  forwardLabel: string
  backLabel: string
  skipLabel: string
  canGoBack: boolean
  canSkip: boolean
  onForward: () => void
  onBack: () => void
  onSkip: () => void
}

interface TourLooks {
  Card: ComponentType<TourCardProps>
  cardStyle: StyleProp<ViewStyle>
  // The dark over the whole screen, while there is no part to point at.
  scrimStyle: StyleProp<ViewStyle>
  spotlightStyle: StyleProp<ViewStyle>
}

interface TourWindowProps extends FeatureTourProps, TourLooks {}

interface TourStageProps extends TourLooks {
  target: RefObject<ViewInstance | null>
  place: number
  card: TourCardProps
  style: StyleProp<ViewStyle>
}

interface TourReadingAreaProps {
  children: ReactNode
  scrollStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
}

interface TourReading {
  scrollRef: RefObject<ComponentRef<typeof ScrollView> | null>
  wordsRef: RefObject<ViewInstance | null>
}

interface TourSize {
  width: number
  height: number
}

interface TourRect extends TourSize {
  x: number
  y: number
}

interface MeasuredStep {
  place: number
  target: TourRect | null
}

interface TourSpotlightProps {
  target: TourRect
  place: number
  stageWidth: number
  style: StyleProp<ViewStyle>
}

export function TourWindow({
  steps,
  open,
  defaultOpen = false,
  onOpenChange,
  step,
  defaultStep = 0,
  onStepChange,
  words: passedWords,
  style,
  Card,
  cardStyle,
  scrimStyle,
  spotlightStyle,
}: TourWindowProps) {
  const words = useWords('featureTour', englishFeatureTourWords, passedWords)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [place, changeStep] = useOwnValue(step, defaultStep, onStepChange)
  const isMotionReduced = useReducedMotion()
  const isOnScreen = useIsOnScreen()

  const shownStep = steps[place]
  const isLastStep = place == steps.length - 1

  // The next time it opens, the tour starts from the beginning.
  function closeTour() {
    changeOpen(false)
    changeStep(defaultStep)
  }

  function goForward() {
    if (isLastStep) {
      closeTour()
      return
    }

    changeStep(place + 1)
  }

  function goBack() {
    changeStep(place - 1)
  }

  function pickForwardLabel() {
    if (isLastStep) {
      return words.done
    }

    return words.next
  }

  if (isOpen == false || isOnScreen == false || shownStep == null) {
    return null
  }

  const card = {
    title: shownStep.title,
    text: shownStep.text,
    progress: words.progress(place + 1, steps.length),
    forwardLabel: pickForwardLabel(),
    backLabel: words.back,
    skipLabel: words.skip,
    canGoBack: place > 0,
    canSkip: isLastStep == false,
    onForward: goForward,
    onBack: goBack,
    onSkip: closeTour,
  }

  return (
    <Modal
      animationType={pickModalMotion(isMotionReduced)}
      navigationBarTranslucent
      onRequestClose={closeTour}
      statusBarTranslucent
      transparent
      visible
    >
      <TourStage
        target={shownStep.target}
        place={place}
        card={card}
        style={style}
        Card={Card}
        cardStyle={cardStyle}
        scrimStyle={scrimStyle}
        spotlightStyle={spotlightStyle}
      />
    </Modal>
  )
}

// The words of a step, which a screen reader reads. Long words scroll.
export function TourReadingArea({
  children,
  scrollStyle,
  style,
}: TourReadingAreaProps) {
  const reading = useContext(SharedTourReading)

  if (reading == null) {
    throw new Error('The words of a tour must sit inside its card')
  }

  const { scrollRef, wordsRef } = reading

  return (
    <ScrollView
      alwaysBounceVertical={false}
      ref={scrollRef}
      style={scrollStyle}
    >
      <View
        accessibilityLiveRegion="polite"
        accessible
        ref={wordsRef}
        style={[style, styles.noRing]}
        tabIndex={-1}
      >
        {children}
      </View>
    </ScrollView>
  )
}

function TourStage({
  target,
  place,
  card,
  style,
  Card,
  cardStyle,
  scrimStyle,
  spotlightStyle,
}: TourStageProps) {
  const direction = useDirection()
  const stageRef = useRef<ViewInstance | null>(null)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const wordsRef = useRef<ViewInstance | null>(null)
  const [stageSize, setStageSize] = useState<TourSize | null>(null)
  const [cardHeight, setCardHeight] = useState(0)
  const [measuredStep, setMeasuredStep] = useState<MeasuredStep | null>(null)

  const isReady = stageSize != null && measuredStep != null && cardHeight > 0

  useEffect(function startReading() {
    if (wordsRef.current != null) {
      moveReaderToCard(wordsRef.current)
    }
  }, [])

  useEffect(
    function followTarget() {
      if (stageSize == null) {
        return
      }

      function measureStep() {
        measureOnStage(target.current, stageRef.current, function keep(rect) {
          setMeasuredStep({ place, target: rect })
        })
      }

      if (target.current != null) {
        bringTargetIntoView(target.current)
      }

      if (wordsRef.current != null) {
        keepReaderOnCard(wordsRef.current)
      }

      scrollRef.current?.scrollTo({ y: 0, animated: false })
      measureStep()

      return followPageMoves(measureStep)
    },
    [place, target, stageSize],
  )

  function rememberStageSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setStageSize({ width, height })
  }

  function rememberCardHeight(event: LayoutChangeEvent) {
    setCardHeight(event.nativeEvent.layout.height)
  }

  const stage = stageSize ?? NO_SIZE
  const measuredPlace = measuredStep?.place ?? place
  const measuredTarget = measuredStep?.target ?? null
  const cardSize = { width: readCardWidth(stage.width), height: cardHeight }
  const cardPlace = placeTourCard({ target: measuredTarget, cardSize, stage })
  const cardStart = turnForPhone(cardPlace.x, cardSize.width, stage.width)

  const cardLook = {
    width: cardSize.width,
    left: useTourGlide(cardStart, measuredPlace),
    top: useTourGlide(cardPlace.y, measuredPlace),
  }

  return (
    <View
      collapsable={false}
      onLayout={rememberStageSize}
      ref={stageRef}
      style={[styles.stage, isReady == false && styles.unmeasured]}
    >
      {measuredTarget == null && <View style={scrimStyle} />}

      {measuredTarget != null && (
        <TourSpotlight
          place={measuredPlace}
          stageWidth={stage.width}
          style={spotlightStyle}
          target={measuredTarget}
        />
      )}

      <Animated.View
        accessibilityViewIsModal
        dir={direction}
        onLayout={rememberCardHeight}
        style={[cardStyle, cardLook, pickTallestCard(stageSize), style]}
      >
        <SharedTourReading value={{ scrollRef, wordsRef }}>
          <Card {...card} />
        </SharedTourReading>
      </Animated.View>
    </View>
  )
}

// The dark around the part is the shadow of one empty frame, so the frame can
// have round corners and travel to the next part.
function TourSpotlight({
  target,
  place,
  stageWidth,
  style,
}: TourSpotlightProps) {
  const width = target.width + SPOTLIGHT_ROOM * 2
  const height = target.height + SPOTLIGHT_ROOM * 2
  const left = turnForPhone(target.x - SPOTLIGHT_ROOM, width, stageWidth)
  const top = target.y - SPOTLIGHT_ROOM

  const placeLook = {
    left: useTourGlide(left, place),
    top: useTourGlide(top, place),
    width: useTourGlide(width, place),
    height: useTourGlide(height, place),
  }

  return <Animated.View style={[style, placeLook]} />
}

// Travels when the step changes. When the page scrolls or gets another size it
// is there at once.
function useTourGlide(goal: number, place: number): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const shownPlace = useRef(place)
  const isGliding = useRef(false)
  const position = useAnimatedValue(goal)

  useEffect(
    function goToGoal() {
      const isNewStep = shownPlace.current != place
      const shouldGlide = isNewStep || isGliding.current

      shownPlace.current = place

      if (isMotionReduced || shouldGlide == false) {
        position.setValue(goal)
        return
      }

      isGliding.current = true

      // The size and the corner of a view cannot move on the native driver.
      Animated.timing(position, {
        toValue: goal,
        duration: GLIDE_MILLISECONDS * timeScale,
        useNativeDriver: false,
      }).start(function rememberArrival({ finished }) {
        if (finished) {
          isGliding.current = false
        }
      })
    },
    [goal, isMotionReduced, place, position, timeScale],
  )

  return position
}

const GLIDE_MILLISECONDS = 240
const SPOTLIGHT_ROOM = 6
const SCREEN_MARGIN = 16
const CARD_GAP = 12
const WIDEST_CARD = 320

const NO_SIZE: TourSize = { width: 0, height: 0 }

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    overflow: 'hidden',
  },
  unmeasured: {
    opacity: 0,
  },
  noRing: {
    outlineWidth: 0,
  },
})

const SharedTourReading = createContext<TourReading | null>(null)

function pickModalMotion(isMotionReduced: boolean) {
  if (isMotionReduced) {
    return 'none'
  }

  return 'fade'
}

function readCardWidth(stageWidth: number): number {
  return Math.min(WIDEST_CARD, stageWidth - SCREEN_MARGIN * 2)
}

function pickTallestCard(stageSize: TourSize | null) {
  if (stageSize == null) {
    return null
  }

  return { maxHeight: stageSize.height - SCREEN_MARGIN * 2 }
}

interface TourCardRoom {
  target: TourRect | null
  cardSize: TourSize
  stage: TourSize
}

// Under the part when there is room, otherwise above it, then beside it. A part
// that fills the screen gets the card over its lower end.
export function placeTourCard({ target, cardSize, stage }: TourCardRoom) {
  const centeredX = (stage.width - cardSize.width) / 2
  const centeredY = (stage.height - cardSize.height) / 2

  if (target == null) {
    return { x: centeredX, y: centeredY }
  }

  const lastX = stage.width - cardSize.width - SCREEN_MARGIN
  const lastY = stage.height - cardSize.height - SCREEN_MARGIN
  const distance = SPOTLIGHT_ROOM + CARD_GAP

  // A card too large for the screen keeps its start in sight.
  const farthestX = Math.max(lastX, SCREEN_MARGIN)
  const farthestY = Math.max(lastY, SCREEN_MARGIN)

  const alignedX = target.x + (target.width - cardSize.width) / 2
  const alignedY = target.y + (target.height - cardSize.height) / 2
  const x = keepBetween(alignedX, SCREEN_MARGIN, farthestX)
  const y = keepBetween(alignedY, SCREEN_MARGIN, farthestY)

  const underTarget = target.y + target.height + distance
  const aboveTarget = target.y - distance - cardSize.height
  const rightOfTarget = target.x + target.width + distance
  const leftOfTarget = target.x - distance - cardSize.width

  if (underTarget <= lastY) {
    return { x, y: keepBetween(underTarget, SCREEN_MARGIN, farthestY) }
  }

  if (aboveTarget >= SCREEN_MARGIN) {
    return { x, y: keepBetween(aboveTarget, SCREEN_MARGIN, farthestY) }
  }

  if (rightOfTarget <= lastX) {
    return { x: keepBetween(rightOfTarget, SCREEN_MARGIN, farthestX), y }
  }

  if (leftOfTarget >= SCREEN_MARGIN) {
    return { x: keepBetween(leftOfTarget, SCREEN_MARGIN, farthestX), y }
  }

  return { x, y: lastY }
}

// A phone that reads from right to left counts `left` from the right side. A
// browser does not.
function turnForPhone(left: number, width: number, stageWidth: number) {
  if (Platform.OS == 'web' || I18nManager.isRTL == false) {
    return left
  }

  return stageWidth - left - width
}

// Measures from the corner of the stage, which covers the status bar.
function measureOnStage(
  target: ViewInstance | null,
  stage: ViewInstance | null,
  onMeasured: (rect: TourRect | null) => void,
) {
  if (target == null || stage == null) {
    onMeasured(null)
    return
  }

  stage.measureInWindow(function measureTarget(stageX, stageY) {
    target.measureInWindow(function keepRect(x, y, width, height) {
      if (width == 0 || height == 0) {
        onMeasured(null)
        return
      }

      const top = y - stageY + readStatusBarHeight()

      onMeasured({ x: x - stageX, y: top, width, height })
    })
  })
}

// A web page that is built ahead of time cannot hold a modal, so there the tour
// waits for the screen.
function useIsOnScreen(): boolean {
  return useSyncExternalStore(subscribeToNothing, readOnScreen, readOnServer)
}

function subscribeToNothing() {
  return function stopListening() {}
}

function readOnScreen() {
  return true
}

function readOnServer() {
  return false
}
