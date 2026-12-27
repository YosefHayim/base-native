import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { useDirection } from './direction'
import { Icon, type IconName } from './icon'
import { canUseNativeDriver } from './native-driver'
import { useIsWatched, useSlideClock } from './story-viewer-clock'
import {
  type CardTurn,
  HEADING_TOP,
  PRESS_AREA,
  StoryFace,
} from './story-viewer-face'
import {
  type FilledStory,
  isFarEnough,
  listStoriesWithSlides,
  type OpenSlides,
  PRESS_WOBBLE,
  pickBeside,
  pickCardSize,
  pickOpenSlide,
  readDrag,
  readPressStep,
  type Story,
  type StoryDrag,
  type StoryStep,
} from './story-viewer-rules'
import { englishStoryViewerWords } from './story-viewer-words'
import { Text } from './text'
import { useWindowBackButton } from './use-back-button'
import { useControlledOpen } from './use-controlled-open'
import {
  useFadeScale,
  useReducedMotion,
  useTimeScale,
} from './use-reduced-motion'
import { useWords } from './use-words'
import { WindowTop } from './window-top'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

export { StoryRings, type StoryRingsSize } from './story-viewer-rings'

export type StoryViewerStage = 'screen' | 'frame'

interface StoryViewerWords {
  closeLabel?: string
  pauseLabel?: string
  playLabel?: string
  earlierLabel?: string
  laterLabel?: string
  formatPlace?: (slideNumber: number, slideCount: number) => string
}

interface StoryViewerProps extends StoryViewerWords {
  stories: readonly Story[]
  value?: string
  defaultValue?: string
  onValueChange?: (storyId: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  seen?: readonly string[]
  onSeen?: (slideId: string, storyId: string) => void
  stage?: StoryViewerStage
  style?: StyleProp<ViewStyle>
}

interface StoryStageProps extends Required<StoryViewerWords> {
  stories: readonly FilledStory[]
  shownStory: FilledStory
  seen: readonly string[]
  isOpen: boolean
  isThereAtOnce: boolean
  stage: StoryViewerStage
  style: StyleProp<ViewStyle>
  onStoryChange: (storyId: string) => void
  onSeen?: ((slideId: string, storyId: string) => void) | undefined
  onClose: () => void
  onGone: () => void
}

interface ShellProps {
  stage: StoryViewerStage
  label: string
  onClose: () => void
  children: ReactNode
}

interface FaceButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

interface StepButtonProps {
  step: StoryStep
  label: string
  isBeside: boolean
  isRightToLeft: boolean
  onPress: () => void
}

type Touch = 'none' | 'press' | StoryDrag

export function StoryViewer({
  stories,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  seen = NOTHING_SEEN,
  onSeen,
  stage = 'screen',
  closeLabel,
  pauseLabel,
  playLabel,
  earlierLabel,
  laterLabel,
  formatPlace,
  style,
}: StoryViewerProps) {
  const words = useWords('storyViewer', englishStoryViewerWords, {
    close: closeLabel,
    pause: pauseLabel,
    play: playLabel,
    previousSlide: earlierLabel,
    nextSlide: laterLabel,
    slidePlace: formatPlace,
  })
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [storedValue, setStoredValue] = useState(defaultValue)
  const [isThere, setIsThere] = useState(isOpen)
  const [wasClosed, setWasClosed] = useState(isOpen == false)

  const shownId = value ?? storedValue
  const storiesWithSlides = listStoriesWithSlides(stories)
  const chosenStory = storiesWithSlides.find(function isChosen(story) {
    return story.id == shownId
  })
  const shownStory = chosenStory ?? storiesWithSlides[0]

  if (isOpen && isThere == false) {
    setIsThere(true)
  }

  function changeStory(storyId: string) {
    setStoredValue(storyId)
    onValueChange?.(storyId)
  }

  function close() {
    changeOpen(false)
  }

  function rememberGone() {
    setIsThere(false)
    setWasClosed(true)
  }

  if (isThere == false || shownStory == null) {
    return null
  }

  return (
    <Shell label={shownStory.name} onClose={close} stage={stage}>
      <StoryStage
        closeLabel={words.close}
        earlierLabel={words.previousSlide}
        formatPlace={words.slidePlace}
        isOpen={isOpen}
        isThereAtOnce={wasClosed == false}
        laterLabel={words.nextSlide}
        onClose={close}
        onGone={rememberGone}
        onSeen={onSeen}
        onStoryChange={changeStory}
        pauseLabel={words.pause}
        playLabel={words.play}
        seen={seen}
        shownStory={shownStory}
        stage={stage}
        stories={storiesWithSlides}
        style={style}
      />
    </Shell>
  )
}

function Shell({ stage, label, onClose, children }: ShellProps) {
  const goBack = useWindowBackButton(stage == 'screen', onClose)

  if (stage == 'frame') {
    return children
  }

  return (
    <Modal
      accessibilityLabel={label}
      animationType="none"
      navigationBarTranslucent
      onRequestClose={goBack}
      statusBarTranslucent
      transparent
      visible
    >
      <WindowTop coversBars>{children}</WindowTop>
    </Modal>
  )
}

function StoryStage({
  stories,
  shownStory,
  seen,
  isOpen,
  isThereAtOnce,
  stage,
  style,
  onStoryChange,
  onSeen,
  onClose,
  onGone,
  closeLabel,
  pauseLabel,
  playLabel,
  earlierLabel,
  laterLabel,
  formatPlace,
}: StoryStageProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const isRightToLeft = useIsRightToLeft()
  const isWatched = useIsWatched()

  // What was seen before opening decides where a story starts. Slides that are
  // seen from now on must not move it.
  const [seenBefore] = useState(seen)
  const [openSlides, setOpenSlides] = useState<OpenSlides>({})
  const [readySlides, setReadySlides] = useState<readonly string[]>([])
  const [startCount, setStartCount] = useState(0)
  const [touch, setTouch] = useState<Touch>('none')
  const [isPaused, setIsPaused] = useState(false)
  const [isSettling, setIsSettling] = useState(false)
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 })
  const [cardWidth, setCardWidth] = useState(0)

  const cardRef = useRef<ComponentRef<typeof View>>(null)
  const cardLeft = useRef(0)
  const touchStart = useRef({ pageX: 0, pageY: 0, time: 0 })
  const restOfLastTurn = useRef(0)
  const toldSlides = useRef(new Set<string>())

  const place = stories.indexOf(shownStory)
  const [position] = useState(function createPosition() {
    return new Animated.Value(place)
  })
  const [presence] = useState(function createPresence() {
    return new Animated.Value(Number(isThereAtOnce))
  })
  const [wordsOpacity] = useState(function createWordsOpacity() {
    return new Animated.Value(1)
  })
  const [pull] = useState(function createPull() {
    return new Animated.ValueXY({ x: 0, y: 0 })
  })

  const shownSlide = pickOpenSlide(shownStory, openSlides, seenBefore)
  const { id: slideId, seconds = USUAL_SECONDS, source } = shownSlide
  const slideNumber = shownStory.slides.indexOf(shownSlide) + 1
  const isPictureReady = source == null || readySlides.includes(slideId)
  const isTurning = touch == 'turn' || isSettling
  const freeCard = pickCardSize(stageSize)
  const isFreeCard = stage == 'screen' && freeCard != null

  const progress = useSlideClock({
    slideKey: `${startCount} ${shownStory.id} ${slideId}`,
    milliseconds: seconds * 1000,
    running:
      isOpen &&
      isWatched &&
      isPictureReady &&
      isPaused == false &&
      isMotionReduced == false &&
      touch == 'none' &&
      isSettling == false,
    onEnd: goLater,
  })

  const [wholeLine] = useState(function createWholeLine() {
    return new Animated.Value(1)
  })

  const tellSeen = useEffectEvent(function tellSeen(seenId: string) {
    if (toldSlides.current.has(seenId)) {
      return
    }

    toldSlides.current.add(seenId)
    onSeen?.(seenId, shownStory.id)
  })

  const tellGone = useEffectEvent(onGone)

  useEffect(
    function rememberSeen() {
      if (isOpen) {
        tellSeen(slideId)
      }
    },
    [isOpen, slideId],
  )

  useEffect(
    function comeOrGo() {
      Animated.timing(presence, {
        toValue: Number(isOpen),
        duration: COME_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      }).start(function finishGoing({ finished }) {
        if (finished && isOpen == false) {
          tellGone()
        }
      })
    },
    [isOpen, presence, timeScale],
  )

  useLayoutEffect(
    function turnToShownStory() {
      if (touch == 'turn') {
        return
      }

      if (isSettling == false) {
        position.setValue(place)
        return
      }

      const turn = Animated.timing(position, {
        toValue: place,
        duration: TURN_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      turn.start(function finishTurn({ finished }) {
        if (finished) {
          setIsSettling(false)
        }
      })

      return function stopTurn() {
        turn.stop()
      }
    },
    [place, touch, isSettling, position, timeScale],
  )

  useEffect(
    function bringBackAfterPull() {
      if (touch != 'none' || isOpen == false) {
        return
      }

      Animated.spring(pull, {
        toValue: { x: 0, y: 0 },
        bounciness: 0,
        speed: 18,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [touch, isOpen, pull],
  )

  useEffect(
    function clearPictureWhileHeld() {
      if (touch == 'press') {
        Animated.timing(wordsOpacity, {
          toValue: 0,
          delay: HOLD_MILLISECONDS,
          duration: 160 * fadeScale,
          useNativeDriver: canUseNativeDriver(),
        }).start()

        return
      }

      Animated.timing(wordsOpacity, {
        toValue: 1,
        duration: 120 * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [fadeScale, touch, wordsOpacity],
  )

  function showSlide(nextSlideId: string) {
    setOpenSlides({ ...openSlides, [shownStory.id]: nextSlideId })
  }

  function goToStory(storyId: string) {
    // The slide that shows now is where this story opens again.
    showSlide(slideId)
    setIsSettling(isMotionReduced == false)
    onStoryChange(storyId)
  }

  function step(direction: StoryStep) {
    const slideBeside = pickBeside(shownStory.slides, slideId, direction)

    if (slideBeside != null) {
      showSlide(slideBeside.id)
      return
    }

    const storyBeside = pickBeside(stories, shownStory.id, direction)

    if (storyBeside != null) {
      goToStory(storyBeside.id)
      return
    }

    if (direction == 'later') {
      onClose()
      return
    }

    // Before the very first slide there is only that slide again.
    setStartCount(startCount + 1)
  }

  function goLater() {
    step('later')
  }

  function goEarlier() {
    step('earlier')
  }

  function readMove(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent
    let across = pageX - touchStart.current.pageX

    if (isRightToLeft) {
      across = -across
    }

    return { across, down: pageY - touchStart.current.pageY }
  }

  function startTouch(event: GestureResponderEvent) {
    const { pageX, pageY, timestamp } = event.nativeEvent

    touchStart.current = { pageX, pageY, time: timestamp }
    setTouch('press')

    cardRef.current?.measureInWindow(function rememberLeft(left) {
      cardLeft.current = left
    })
  }

  function followTouch(event: GestureResponderEvent) {
    const move = readMove(event)
    let drag = touch

    if (touch == 'press') {
      drag = readDrag(move) ?? 'press'

      // In a page a finger that moves down scrolls it.
      if (drag == 'pull' && stage == 'frame') {
        return
      }

      setTouch(drag)
    }

    // A quick second swipe catches the card while it still turns.
    if (touch == 'press' && drag == 'turn') {
      position.stopAnimation(function rememberTurn(stoppedAt) {
        restOfLastTurn.current = stoppedAt - place
      })
    }

    if (drag == 'turn' && isMotionReduced == false) {
      turnWithFinger(move.across)
    }

    if (drag == 'pull') {
      const { pageX } = event.nativeEvent

      pull.setValue({
        x: pageX - touchStart.current.pageX,
        y: Math.max(move.down, 0),
      })
    }
  }

  function turnWithFinger(across: number) {
    const direction = readTurnStep(across)
    const storyBeside = pickBeside(stories, shownStory.id, direction)
    const share = across / Math.max(cardWidth, 1)
    const startedAt = place + restOfLastTurn.current

    if (storyBeside == null) {
      position.setValue(startedAt - share * END_RESISTANCE)
      return
    }

    position.setValue(startedAt - share)
  }

  function endTouch(event: GestureResponderEvent) {
    const move = readMove(event)
    const milliseconds = event.nativeEvent.timestamp - touchStart.current.time

    setTouch('none')

    if (touch == 'turn') {
      endTurn(move.across, milliseconds)
      return
    }

    if (touch == 'pull') {
      const isPulledAway = isFarEnough({
        distance: move.down,
        milliseconds,
        size: stageSize.height,
      })

      if (isPulledAway) {
        onClose()
      }

      return
    }

    const hasMoved = Math.abs(move.down) > PRESS_WOBBLE

    if (hasMoved || milliseconds > HOLD_MILLISECONDS) {
      return
    }

    let distance = event.nativeEvent.pageX - cardLeft.current

    if (isRightToLeft) {
      distance = cardWidth - distance
    }

    step(readPressStep(distance, cardWidth))
  }

  function endTurn(across: number, milliseconds: number) {
    const direction = readTurnStep(across)
    const storyBeside = pickBeside(stories, shownStory.id, direction)
    const isTurned = isFarEnough({
      distance: Math.abs(across),
      milliseconds,
      size: cardWidth,
    })

    if (storyBeside != null && isTurned) {
      goToStory(storyBeside.id)
      return
    }

    setIsSettling(isMotionReduced == false)
  }

  function dropTouch() {
    setTouch('none')
    setIsSettling(touch == 'turn' && isMotionReduced == false)
  }

  function mayTakeTouchAway() {
    return stage == 'frame' && touch == 'press'
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'Escape') {
      event.preventDefault()
      onClose()
      return
    }

    if (key != 'ArrowLeft' && key != 'ArrowRight') {
      return
    }

    event.preventDefault()

    if ((key == 'ArrowRight') == isRightToLeft) {
      goEarlier()
      return
    }

    goLater()
  }

  function rememberReady() {
    setReadySlides([...readySlides, slideId])
  }

  function togglePaused() {
    setIsPaused(isPaused == false)
  }

  function rememberStage(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setStageSize({ width, height })
  }

  function rememberCard(event: LayoutChangeEvent) {
    setCardWidth(event.nativeEvent.layout.width)
  }

  function pickLineProgress() {
    if (isMotionReduced) {
      return wholeLine
    }

    return progress
  }

  function pickPauseWords(): Pick<FaceButtonProps, 'icon' | 'label'> {
    if (isPaused) {
      return { icon: 'play', label: playLabel }
    }

    return { icon: 'pause', label: pauseLabel }
  }

  const turn: CardTurn = {
    position,
    width: cardWidth,
    isRightToLeft,
    isFlat: isMotionReduced,
  }

  const pullLength = Math.max(stageSize.height, 1)
  const backdropOpacity = pull.y.interpolate({
    inputRange: [0, pullLength],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })
  const pullScale = pull.y.interpolate({
    inputRange: [0, pullLength],
    outputRange: [1, 0.6],
    extrapolate: 'clamp',
  })
  const comeScale = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
  })

  const shownPlaces = stories.filter(function isNear(_story, storyPlace) {
    if (isTurning) {
      return Math.abs(storyPlace - place) <= 1
    }

    return storyPlace == place
  })

  const isCardLoose = touch == 'pull' || isFreeCard || isOpen == false
  const spokenPlace = formatPlace(slideNumber, shownStory.slides.length)

  return (
    <View
      onKeyDown={handleKeyDown}
      onLayout={rememberStage}
      style={[
        stage == 'screen' && looks.screen,
        stage == 'frame' && looks.frame,
        style,
      ]}
    >
      {stage == 'screen' && (
        <Animated.View style={[looks.backdrop, { opacity: presence }]}>
          <Animated.View
            style={[looks.backdropInk, { opacity: backdropOpacity }]}
          />
        </Animated.View>
      )}

      <Animated.View
        style={[
          looks.card,
          isFreeCard && freeCard,
          isCardLoose && looks.looseCard,
          {
            opacity: presence,
            transform: [
              { translateX: pull.x },
              { translateY: pull.y },
              { scale: pullScale },
              { scale: comeScale },
            ],
          },
        ]}
      >
        <View
          onLayout={rememberCard}
          onResponderGrant={startTouch}
          onResponderMove={followTouch}
          onResponderRelease={endTouch}
          onResponderTerminate={dropTouch}
          onResponderTerminationRequest={mayTakeTouchAway}
          onStartShouldSetResponder={takeTouch}
          ref={cardRef}
          style={[looks.touch, stage == 'screen' && looks.wholeTouch]}
        >
          {shownPlaces.map(function showFace(story) {
            const storyPlace = stories.indexOf(story)

            if (storyPlace != place) {
              return (
                <StoryFace
                  key={story.id}
                  place={storyPlace}
                  slide={pickOpenSlide(story, openSlides, seenBefore)}
                  story={story}
                  turn={turn}
                />
              )
            }

            return (
              <StoryFace
                key={story.id}
                onReady={rememberReady}
                place={storyPlace}
                progress={pickLineProgress()}
                slide={shownSlide}
                story={story}
                turn={turn}
                wordsOpacity={wordsOpacity}
              />
            )
          })}
        </View>

        {/* Outside the faces: a face that turns away would take the focus. */}
        <Animated.View style={[looks.buttons, { opacity: wordsOpacity }]}>
          {isMotionReduced == false && (
            <FaceButton {...pickPauseWords()} onPress={togglePaused} />
          )}
          <FaceButton icon="close" label={closeLabel} onPress={onClose} />
        </Animated.View>

        <Text accessibilityLiveRegion="polite" style={looks.spoken}>
          {`${shownStory.name}. ${spokenPlace}. ${shownSlide.label}`}
        </Text>

        <StepButton
          isBeside={isFreeCard}
          isRightToLeft={isRightToLeft}
          label={earlierLabel}
          onPress={goEarlier}
          step="earlier"
        />
        <StepButton
          isBeside={isFreeCard}
          isRightToLeft={isRightToLeft}
          label={laterLabel}
          onPress={goLater}
          step="later"
        />
      </Animated.View>
    </View>
  )
}

function FaceButton({ icon, label, onPress }: FaceButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [looks.faceButton, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={pickLook}
    >
      <Icon color={design.viewerInk} height={20} name={icon} width={20} />
    </Pressable>
  )
}

// Beside a free card these are round buttons. On a phone a finger presses the
// picture itself, so they only serve the keyboard and the screen reader.
function StepButton({
  step,
  label,
  isBeside,
  isRightToLeft,
  onPress,
}: StepButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isEarlier = step == 'earlier'

  function pickLook({ pressed }: PressableStateCallbackType) {
    if (isBeside) {
      return [
        looks.stepBeside,
        isEarlier && looks.earlierBeside,
        isEarlier == false && looks.laterBeside,
        pressed && looks.pressed,
      ]
    }

    return [
      looks.stepOnCard,
      isEarlier && looks.earlierOnCard,
      isEarlier == false && looks.laterOnCard,
    ]
  }

  function pickArrow() {
    if (isEarlier == isRightToLeft) {
      return 'chevron-right'
    }

    return 'chevron-left'
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={pickLook}
    >
      {isBeside && (
        <Icon
          color={design.viewerInk}
          height={22}
          name={pickArrow()}
          width={22}
        />
      )}
    </Pressable>
  )
}

function takeTouch() {
  return true
}

// A finger that moves toward the start brings the later story.
function readTurnStep(across: number): StoryStep {
  if (across < 0) {
    return 'later'
  }

  return 'earlier'
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const NOTHING_SEEN: readonly string[] = []
const USUAL_SECONDS = 5
const HOLD_MILLISECONDS = 260
const COME_MILLISECONDS = 240
const TURN_MILLISECONDS = 420
const END_RESISTANCE = 0.22

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    screen: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    frame: {
      width: '100%',
      aspectRatio: 9 / 16,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
    },
    backdropInk: {
      flex: 1,
      backgroundColor: design.viewerBackground,
    },
    card: {
      width: '100%',
      height: '100%',
    },
    looseCard: {
      borderRadius: design.radiusExtraLarge,
    },
    touch: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: 'inherit',
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
      backgroundColor: design.viewerBackground,
    },
    wholeTouch: {
      touchAction: 'none',
    },
    buttons: {
      position: 'absolute',
      top: HEADING_TOP,
      end: 0,
      flexDirection: 'row',
    },
    faceButton: {
      width: PRESS_AREA,
      height: PRESS_AREA,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PRESS_AREA / 2,
    },
    pressed: {
      opacity: 0.6,
    },
    stepOnCard: {
      position: 'absolute',
      top: '20%',
      bottom: '20%',
      pointerEvents: 'none',
    },
    earlierOnCard: {
      start: 0,
      width: '33%',
    },
    laterOnCard: {
      end: 0,
      width: '67%',
    },
    stepBeside: {
      position: 'absolute',
      top: '50%',
      width: PRESS_AREA,
      height: PRESS_AREA,
      marginTop: -PRESS_AREA / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PRESS_AREA / 2,
      backgroundColor: design.viewerControl,
    },
    earlierBeside: {
      start: -PRESS_AREA - 20,
    },
    laterBeside: {
      end: -PRESS_AREA - 20,
    },
    spoken: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      color: design.transparent,
      pointerEvents: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
