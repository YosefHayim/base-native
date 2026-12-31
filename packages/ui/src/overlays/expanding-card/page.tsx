import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  AccessibilityInfo,
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Modal,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import type { Direction } from '../../design/direction'
import { KEEP_FINGER } from '../../device/keep-finger'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useWindowBackButton } from '../../hooks/use-back-button'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { CloseIcon } from '../../icons/single/close-glyph'
import { AnimatedText } from '../../words-and-labels/text/text'
import { WindowTop } from '../window-top'
import {
  type CardParts,
  describeTravel,
  type StageSize,
  shouldCloseAfterPull,
  type Travel,
} from './travel'

interface ExpandingCardPageProps {
  title: string
  description: string | undefined
  picture: ReactNode
  children: ReactNode
  open: boolean
  closeLabel: string
  topInset: number
  bottomInset: number
  measureParts: (stage: ViewInstance | null) => Promise<CardParts>
  onLeave: () => void
  onReturn: () => void
  onClose: () => void
}

interface TouchPlace {
  pageX: number
  pageY: number
  milliseconds: number
}

interface PullTouch {
  start: TouchPlace
  last: TouchPlace
  speed: number
  isPulling: boolean
}

interface Glide {
  value: Animated.Value | Animated.ValueXY
  toValue: number | { x: number; y: number }
  isMotionReduced: boolean
}

export function ExpandingCardPage({
  title,
  description,
  picture,
  children,
  open,
  closeLabel,
  topInset,
  bottomInset,
  measureParts,
  onLeave,
  onReturn,
  onClose,
}: ExpandingCardPageProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const goBack = useWindowBackButton(open, onClose)

  const stageRef = useRef<ViewInstance>(null)
  const closeRef = useRef<ViewInstance>(null)
  const stageSize = useRef<StageSize>({ width: 0, height: 0 })
  const scrolledBy = useRef(0)
  const touchRef = useRef<PullTouch | null>(null)

  const [travel, setTravel] = useState<Travel | null>(null)
  const [scrolledAway, setScrolledAway] = useState(0)
  // The same height as in stageSize, for drawing: a ref must not be read there.
  const [stageHeight, setStageHeight] = useState(0)

  // 0 is the card in its place, 1 the open page.
  const growth = useAnimatedValue(0)
  const [pull] = useState(function createPull() {
    return new Animated.ValueXY({ x: 0, y: 0 })
  })

  const isMeasured = travel != null

  async function measureTravel() {
    const parts = await measureParts(stageRef.current)

    setTravel(
      describeTravel({
        parts,
        stage: stageSize.current,
        padding: design.dialogPadding,
        isRightToLeft,
      }),
    )
  }

  function measureStage(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    stageSize.current = { width, height }
    setStageHeight(height)
    measureTravel().then(onLeave)
  }

  const tellReturned = useEffectEvent(onReturn)
  const letGoOfPull = useEffectEvent(settlePull)
  const measureAgain = useEffectEvent(measureTravel)

  useEffect(
    function growOrReturn() {
      if (open && isMeasured) {
        glide({ value: growth, toValue: 1, isMotionReduced }).start()
      }

      if (open) {
        return
      }

      if (isMeasured == false) {
        tellReturned()
        return
      }

      let isStillClosing = true

      function finishReturn({ finished }: { finished: boolean }) {
        if (finished) {
          tellReturned()
        }
      }

      function flyHome() {
        if (isStillClosing == false) {
          return
        }

        letGoOfPull()
        glide({ value: growth, toValue: 0, isMotionReduced }).start(
          finishReturn,
        )
      }

      // The page behind can have scrolled or changed since the card left it.
      setScrolledAway(scrolledBy.current)
      measureAgain().then(flyHome)

      return function stopReturn() {
        isStillClosing = false
      }
    },
    [open, isMeasured, isMotionReduced, growth],
  )

  const measureForNewWords = useEffectEvent(function measureForNewWords() {
    if (open && isMeasured) {
      measureTravel()
    }
  })

  // The page gives the words the room of their line on the card, so other words
  // need another measure.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the words are not read here, they are measured on the screen
  useEffect(
    function fitNewWords() {
      measureForNewWords()
    },
    [title, description],
  )

  useEffect(
    function moveFocusIn() {
      if (isMeasured && closeRef.current != null) {
        focusOn(closeRef.current)
      }
    },
    [isMeasured],
  )

  function settlePull() {
    touchRef.current = null
    glide({ value: pull, toValue: { x: 0, y: 0 }, isMotionReduced }).start()
  }

  function rememberScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolledBy.current = event.nativeEvent.contentOffset.y
  }

  function rememberTouch(event: GestureResponderEvent) {
    const place = readTouchPlace(event)

    touchRef.current = { start: place, last: place, speed: 0, isPulling: false }

    return false
  }

  // Only a pull down from the very top belongs to the card. Everything else
  // stays with the page's own scrolling.
  function shouldTakePull(event: GestureResponderEvent) {
    const touch = touchRef.current

    if (touch == null || travel == null || open == false) {
      return false
    }

    const movedDown = event.nativeEvent.pageY - touch.start.pageY
    const movedAcross = event.nativeEvent.pageX - touch.start.pageX
    const isPullingDown =
      movedDown > PULL_START && movedDown > Math.abs(movedAcross)

    if (isPullingDown == false || scrolledBy.current > 0) {
      return false
    }

    const pictureBottom = travel.card.to.y + travel.picture.to.height
    const isOnPicture = touch.start.pageY < pictureBottom

    // A mouse on the words selects them.
    return isOnPicture || isMouse(event.nativeEvent) == false
  }

  function startPull() {
    if (touchRef.current != null) {
      touchRef.current.isPulling = true
    }

    return KEEP_FINGER
  }

  function followFinger(event: GestureResponderEvent) {
    const touch = touchRef.current

    if (touch == null || touch.isPulling == false) {
      return
    }

    const place = readTouchPlace(event)
    const passedMilliseconds = place.milliseconds - touch.last.milliseconds

    if (passedMilliseconds > 0) {
      touch.speed = (place.pageY - touch.last.pageY) / passedMilliseconds
      touch.last = place
    }

    pull.setValue({
      x: place.pageX - touch.start.pageX,
      y: Math.max(place.pageY - touch.start.pageY, 0),
    })
  }

  function letGo(event: GestureResponderEvent) {
    const touch = touchRef.current

    if (touch == null || touch.isPulling == false) {
      return
    }

    const place = readTouchPlace(event)
    const restedMilliseconds = place.milliseconds - touch.last.milliseconds

    const shouldClose = shouldCloseAfterPull({
      distance: place.pageY - touch.start.pageY,
      speed: pickReleaseSpeed(touch.speed, restedMilliseconds),
    })

    settlePull()

    if (shouldClose) {
      onClose()
    }
  }

  function keepTouch() {
    return false
  }

  const pullTouches = {
    onStartShouldSetResponderCapture: rememberTouch,
    onMoveShouldSetResponderCapture: shouldTakePull,
    onResponderGrant: startPull,
    onResponderMove: followFinger,
    onResponderRelease: letGo,
    onResponderTerminate: settlePull,
    onResponderTerminationRequest: keepTouch,
  }

  function move(from: number, to: number) {
    return growth.interpolate({ inputRange: [0, 1], outputRange: [from, to] })
  }

  function arrive(startsAt: number) {
    return growth.interpolate({
      inputRange: [startsAt, 1],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    })
  }

  function describeCardMove({ card }: Travel) {
    const shrinking = pull.y.interpolate({
      inputRange: [0, card.to.height],
      outputRange: [1, SMALLEST_PULLED_SCALE],
      extrapolate: 'clamp',
    })

    return {
      width: move(card.from.width, card.to.width),
      height: move(card.from.height, card.to.height),
      transform: [
        { translateX: Animated.add(move(card.from.x, card.to.x), pull.x) },
        { translateY: Animated.add(move(card.from.y, card.to.y), pull.y) },
        { scale: shrinking },
      ],
    }
  }

  // A page that fills the screen has square corners, and gets round ones back
  // as soon as it is pulled off the screen's edges.
  function describeCorners({ fillsScreen }: Travel) {
    const closedRadius = design.radiusExtraLarge

    if (fillsScreen == false) {
      return { borderRadius: closedRadius }
    }

    const pulledRadius = pull.y.interpolate({
      inputRange: [0, FULL_CORNER_PULL],
      outputRange: [0, closedRadius],
      extrapolate: 'clamp',
    })
    const cornersOnPage = Animated.multiply(growth, pulledRadius)

    return { borderRadius: Animated.add(move(closedRadius, 0), cornersOnPage) }
  }

  // A picture from beside the words reaches the far edge early, so no empty
  // strip travels along next to it.
  function describePictureMove({ card, picture: { from, to } }: Travel) {
    const cardGrowth = card.to.width - card.from.width
    const cardWidthOnTheWay = card.from.width + cardGrowth * PICTURE_FILLS_AT

    return {
      width: growth.interpolate({
        inputRange: [0, PICTURE_FILLS_AT, 1],
        outputRange: [from.width, cardWidthOnTheWay, to.width],
      }),
      height: move(from.height, to.height),
      transform: [
        { translateX: move(from.x, to.x) },
        { translateY: move(from.y, to.y) },
      ],
    }
  }

  function describeWordMove({
    from,
    to,
    growth: wordGrowth,
    passesPicture,
  }: WordMove) {
    return {
      width: to.width + ROUNDING_ROOM,
      transform: [
        { translateX: move(from.x, to.x) },
        { translateY: move(from.y, to.y) },
        { scale: move(1 / wordGrowth, 1) },
      ],
      opacity: describeWordLight(passesPicture),
    }
  }

  // Words from beside the picture have to cross it on their way to the page, so
  // they step out for a moment and never stand on it.
  function describeWordLight(passesPicture: boolean) {
    if (passesPicture == false) {
      return 1
    }

    return growth.interpolate({
      inputRange: [0, 0.05, 0.8, 1],
      outputRange: [1, 0, 0, 1],
      extrapolate: 'clamp',
    })
  }

  const pageDirection = pickDirection(isRightToLeft)
  const scrimLight = pull.y.interpolate({
    inputRange: [0, stageHeight + 1],
    outputRange: [1, 0.2],
    extrapolate: 'clamp',
  })

  return (
    <Modal
      accessibilityLabel={title}
      animationType="none"
      navigationBarTranslucent
      onRequestClose={goBack}
      statusBarTranslucent
      transparent
      visible
    >
      <View
        accessibilityViewIsModal
        collapsable={false}
        onAccessibilityEscape={onClose}
        onLayout={measureStage}
        ref={stageRef}
        // Places are measured from the left edge in both directions.
        dir="ltr"
        style={[styles.stage, describePhoneDirection('ltr')]}
      >
        <Animated.View
          style={[
            styles.scrim,
            { opacity: Animated.multiply(growth, scrimLight) },
          ]}
        >
          <Pressable
            accessible={false}
            aria-hidden
            focusable={false}
            onPress={onClose}
            style={styles.fill}
            tabIndex={-1}
          />
        </Animated.View>

        {travel != null && (
          <Animated.View style={[styles.card, describeCardMove(travel)]}>
            <Animated.View
              style={[
                styles.shadow,
                describeCorners(travel),
                { opacity: growth },
              ]}
            />

            <Animated.View style={[styles.window, describeCorners(travel)]}>
              <ScrollView
                bounces={false}
                onScroll={rememberScroll}
                overScrollMode="never"
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                style={WEB_SCROLL_LOOK}
              >
                <Animated.View
                  {...pullTouches}
                  style={{
                    width: travel.card.to.width,
                    minHeight: travel.card.to.height,
                    transform: [{ translateY: move(scrolledAway, 0) }],
                  }}
                >
                  <Animated.View
                    style={[styles.picture, describePictureMove(travel)]}
                  >
                    {picture}
                  </Animated.View>

                  <AnimatedText
                    accessibilityRole="header"
                    style={[
                      styles.title,
                      describeTitleSize(design, travel.title.growth),
                      describeWordMove(travel.title),
                    ]}
                  >
                    {title}
                  </AnimatedText>

                  {description != null && (
                    <AnimatedText
                      style={[
                        styles.description,
                        describeDescriptionSize(
                          design,
                          travel.description.growth,
                        ),
                        describeWordMove(travel.description),
                      ]}
                    >
                      {description}
                    </AnimatedText>
                  )}

                  <Animated.View
                    style={{
                      marginTop: travel.bodyTop,
                      opacity: arrive(BODY_ARRIVES_AT),
                      transform: [{ translateY: move(BODY_RISE, 0) }],
                    }}
                  >
                    <View
                      dir={pageDirection}
                      style={[
                        styles.body,
                        describePhoneDirection(pageDirection),
                        { paddingBottom: design.dialogPadding + bottomInset },
                      ]}
                    >
                      <WindowTop coversBars>{children}</WindowTop>
                    </View>
                  </Animated.View>
                </Animated.View>
              </ScrollView>

              <Animated.View
                pointerEvents="box-none"
                style={[
                  styles.closePlace,
                  { top: topInset, opacity: arrive(BODY_ARRIVES_AT) },
                ]}
              >
                <View
                  dir={pageDirection}
                  pointerEvents="box-none"
                  style={describePhoneDirection(pageDirection)}
                >
                  <Pressable
                    accessibilityLabel={closeLabel}
                    accessibilityRole="button"
                    hitSlop={CLOSE_REACH}
                    onPress={onClose}
                    ref={closeRef}
                    style={styles.close}
                  >
                    <CloseIcon color={design.foreground} width={16} />
                  </Pressable>
                </View>
              </Animated.View>

              <Animated.View
                style={[
                  styles.edge,
                  describeCorners(travel),
                  travel.fillsScreen && { opacity: move(1, 0) },
                ]}
              />
            </Animated.View>
          </Animated.View>
        )}
      </View>
    </Modal>
  )
}

type WordMove = Travel['title']

function describeTitleSize(design: Design, growth: number) {
  const fontSize = design.titleSize * growth

  return {
    fontSize,
    lineHeight: fontSize * 1.25,
    letterSpacing: -0.3 * growth,
  }
}

function describeDescriptionSize(design: Design, growth: number) {
  const fontSize = design.labelSize * growth

  return { fontSize, lineHeight: fontSize * 1.4 }
}

function glide({ value, toValue, isMotionReduced }: Glide) {
  if (isMotionReduced) {
    return Animated.timing(value, {
      toValue,
      duration: 0,
      useNativeDriver: false,
    })
  }

  // The picture keeps its shape only when the real width and height change, and
  // the native driver cannot change those.
  return Animated.spring(value, {
    toValue,
    stiffness: 210,
    damping: 25,
    mass: 1,
    overshootClamping: true,
    useNativeDriver: false,
  })
}

function readTouchPlace(event: GestureResponderEvent): TouchPlace {
  const { pageX, pageY, timestamp } = event.nativeEvent

  return { pageX, pageY, milliseconds: timestamp }
}

// A finger that stood still before it let go is not a flick.
function pickReleaseSpeed(speed: number, restedMilliseconds: number): number {
  if (restedMilliseconds > REST_MILLISECONDS) {
    return 0
  }

  return speed
}

// Only a browser's touches tell what made them.
function isMouse(touch: object): boolean {
  return 'type' in touch && touch.type == 'mousemove'
}

function focusOn(target: ViewInstance) {
  if (Platform.OS == 'web') {
    target.focus()
    return
  }

  AccessibilityInfo.sendAccessibilityEvent(target, 'focus')
}

function pickDirection(isRightToLeft: boolean): Direction {
  if (isRightToLeft) {
    return 'rtl'
  }

  return 'ltr'
}

// A phone reads the direction from the style, a browser from the element.
function describePhoneDirection(direction: Direction) {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction }
}

// A pull past the top would also reload the page in a phone's browser, or bounce
// the words inside the card that is being pulled.
const WEB_SCROLL_LOOK = { flex: 1, overscrollBehavior: 'none' } as const

const PULL_START = 4
const FULL_CORNER_PULL = 60
const SMALLEST_PULLED_SCALE = 0.7
const REST_MILLISECONDS = 80

const PICTURE_FILLS_AT = 0.35
const BODY_ARRIVES_AT = 0.6
const BODY_RISE = 40
// Scaled letters can be a hair wider than their box, which would break a line.
const ROUNDING_ROOM = 2

const CLOSE_REACH = 8
const CLOSE_SIDE = 36
const CLOSE_MARGIN = 14

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stage: {
      flex: 1,
      overflow: 'hidden',
    },
    fill: {
      ...StyleSheet.absoluteFill,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    card: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    shadow: {
      ...StyleSheet.absoluteFill,
      borderCurve: 'continuous',
      boxShadow: design.dialogShadow,
    },
    window: {
      flex: 1,
      overflow: 'hidden',
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    picture: {
      position: 'absolute',
      top: 0,
      start: 0,
      overflow: 'hidden',
      userSelect: 'none',
    },
    title: {
      position: 'absolute',
      top: 0,
      start: 0,
      color: design.foreground,
      fontWeight: '600',
      transformOrigin: 'top left',
    },
    description: {
      position: 'absolute',
      top: 0,
      start: 0,
      color: design.mutedForeground,
      transformOrigin: 'top left',
    },
    body: {
      paddingHorizontal: design.dialogPadding,
    },
    closePlace: {
      position: 'absolute',
      start: 0,
      end: 0,
      padding: CLOSE_MARGIN,
    },
    close: {
      alignSelf: 'flex-end',
      width: CLOSE_SIDE,
      height: CLOSE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: CLOSE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: design.border,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
