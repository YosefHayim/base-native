import {
  type ComponentRef,
  type RefObject,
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
  useAnimatedValue,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Button } from './button'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { useDirection } from './direction'
import {
  bringTargetIntoView,
  followPageMoves,
  keepReaderOnCard,
  moveReaderToCard,
} from './feature-tour-page'
import { keepBetween } from './keep-between'
import type { SharedWords } from './language'
import { readStatusBarHeight } from './status-bar-height'
import { Text } from './text'
import { useControlledOpen } from './use-controlled-open'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export interface FeatureTourStep {
  target: RefObject<ViewInstance | null>
  title: string
  text: string
}

interface FeatureTourProps {
  steps: readonly FeatureTourStep[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  step?: number
  defaultStep?: number
  onStepChange?: (nextStep: number) => void
  nextLabel?: string
  backLabel?: string
  skipLabel?: string
  doneLabel?: string
  describeProgress?: (stepNumber: number, stepCount: number) => string
  style?: StyleProp<ViewStyle>
}

interface TourStageProps {
  shownStep: FeatureTourStep
  place: number
  isLastStep: boolean
  progress: string
  forwardLabel: string
  backLabel: string
  skipLabel: string
  onForward: () => void
  onBack: () => void
  onSkip: () => void
  style: StyleProp<ViewStyle>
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
}

export function FeatureTour({
  steps,
  open,
  defaultOpen = false,
  onOpenChange,
  step,
  defaultStep = 0,
  onStepChange,
  nextLabel,
  backLabel,
  skipLabel,
  doneLabel,
  describeProgress,
  style,
}: FeatureTourProps) {
  const words = useWords('featureTour', englishWords, {
    next: nextLabel,
    back: backLabel,
    skip: skipLabel,
    done: doneLabel,
    progress: describeProgress,
  })
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [heldStep, setHeldStep] = useState(defaultStep)
  const isMotionReduced = useReducedMotion()
  const isOnScreen = useIsOnScreen()

  const place = step ?? heldStep
  const shownStep = steps[place]
  const isLastStep = place == steps.length - 1

  function changeStep(nextStep: number) {
    setHeldStep(nextStep)
    onStepChange?.(nextStep)
  }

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
        backLabel={words.back}
        forwardLabel={pickForwardLabel()}
        isLastStep={isLastStep}
        onBack={goBack}
        onForward={goForward}
        onSkip={closeTour}
        place={place}
        progress={words.progress(place + 1, steps.length)}
        shownStep={shownStep}
        skipLabel={words.skip}
        style={style}
      />
    </Modal>
  )
}

function TourStage({
  shownStep,
  place,
  isLastStep,
  progress,
  forwardLabel,
  backLabel,
  skipLabel,
  onForward,
  onBack,
  onSkip,
  style,
}: TourStageProps) {
  const looks = useLooks(describeLooks)
  const direction = useDirection()
  const stageRef = useRef<ViewInstance | null>(null)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const wordsRef = useRef<ViewInstance | null>(null)
  const [stageSize, setStageSize] = useState<TourSize | null>(null)
  const [cardHeight, setCardHeight] = useState(0)
  const [measuredStep, setMeasuredStep] = useState<MeasuredStep | null>(null)

  const { target } = shownStep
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
      style={[looks.stage, isReady == false && looks.unmeasured]}
    >
      {measuredTarget == null && <View style={looks.scrim} />}

      {measuredTarget != null && (
        <TourSpotlight
          place={measuredPlace}
          stageWidth={stage.width}
          target={measuredTarget}
        />
      )}

      <Animated.View
        accessibilityViewIsModal
        dir={direction}
        onLayout={rememberCardHeight}
        style={[looks.card, cardLook, pickTallestCard(stageSize), style]}
      >
        <View style={looks.top}>
          <Text style={looks.progress}>{progress}</Text>
          {isLastStep == false && (
            <Button
              entrance="none"
              label={skipLabel}
              onPress={onSkip}
              size="sm"
              variant="ghost"
            />
          )}
        </View>

        <ScrollView
          alwaysBounceVertical={false}
          ref={scrollRef}
          style={looks.scrolledWords}
        >
          <View
            accessibilityLiveRegion="polite"
            accessible
            ref={wordsRef}
            style={looks.words}
            tabIndex={-1}
          >
            <Text style={looks.title}>{shownStep.title}</Text>
            <Text style={looks.text}>{shownStep.text}</Text>
          </View>
        </ScrollView>

        <View style={looks.actions}>
          {place > 0 && (
            <Button
              entrance="none"
              label={backLabel}
              onPress={onBack}
              size="sm"
              variant="outline"
            />
          )}
          <Button
            entrance="none"
            label={forwardLabel}
            onPress={onForward}
            size="sm"
          />
        </View>
      </Animated.View>
    </View>
  )
}

// The dark around the part is the shadow of one empty frame, so the frame can
// have round corners and travel to the next part.
function TourSpotlight({ target, place, stageWidth }: TourSpotlightProps) {
  const looks = useLooks(describeLooks)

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

  return <Animated.View style={[looks.spotlight, placeLook]} />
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

// Reaches past the edges of the largest screen.
const SCRIM_REACH = 6000

const NO_SIZE: TourSize = { width: 0, height: 0 }

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    stage: {
      flex: 1,
      overflow: 'hidden',
    },
    unmeasured: {
      opacity: 0,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    spotlight: {
      position: 'absolute',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      boxShadow: `0 0 0 2px ${design.ring}, 0 0 0 ${SCRIM_REACH}px ${design.scrim}`,
    },
    card: {
      position: 'absolute',
      gap: design.actionGap,
      padding: design.dialogGap,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: design.controlHeightSmall,
      // The word Skip, not the room around it, lines up with the text below.
      marginTop: -design.actionGap,
      marginEnd: -design.buttonPaddingSmall,
    },
    progress: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    // Long words give way first, so the buttons stay on the screen.
    scrolledWords: {
      flexGrow: 0,
      flexShrink: 1,
    },
    words: {
      gap: design.captionGap,
      outlineWidth: 0,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    text: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 21,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: design.actionGap,
      paddingTop: design.actionGap,
    },
  })

  return looks
}

function pickModalMotion(isMotionReduced: boolean) {
  if (isMotionReduced) {
    return 'none'
  }

  return 'fade'
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    featureTour: FeatureTourWords
  }
}

interface FeatureTourWords extends Pick<SharedWords, 'back' | 'done'> {
  next: string
  skip: string
  progress: (stepNumber: number, stepCount: number) => string
}

const englishWords = {
  next: 'Next',
  skip: 'Skip',
  progress: function writeProgress(stepNumber: number, stepCount: number) {
    return `${stepNumber} of ${stepCount}`
  },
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

prepareLooks(describeLooks)
