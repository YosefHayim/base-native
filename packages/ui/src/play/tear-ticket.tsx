import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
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
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { isScreenReaderClick } from '../buttons/confirm-slider'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { neverScrolls } from '../device/web-touches'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import {
  bendPoint,
  listBend,
  listOutline,
  type PaperPlace,
  type PaperSize,
  pickStampFontSize,
  placeOnScreen,
  readPull,
  readPullProgress,
  readShadeEnd,
  readTear,
  readTurnDegrees,
  type Tear,
  turnPoint,
  writeHoles,
  writePath,
} from './tear-ticket-paper'

export type TearTicketLayout = 'horizontal' | 'vertical'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    tearTicket: TearTicketWords
  }
}

interface TearTicketWords {
  used: string
  tearOffStub: string
}

const englishWords = {
  used: 'Used',
  // Only heard, with a screen reader.
  tearOffStub: 'Tear off the stub',
}

interface TearTicketProps {
  children: ReactNode
  stub: ReactNode
  torn?: boolean
  defaultTorn?: boolean
  onTornChange?: (isTorn: boolean) => void
  layout?: TearTicketLayout
  stampLabel?: string
  tearLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface BoxSize {
  width: number
  height: number
}

interface TicketMotion {
  // 0 is whole, 1 is torn off.
  tear: Animated.Value
  hand: Animated.ValueXY
  fall: Animated.Value
  settle: Animated.Value
  stamp: Animated.Value
}

interface PaperProps {
  place: PaperPlace
  tear: Tear
  isStub: boolean
}

interface StampProps {
  room: number
  label: string
  stamp: Animated.Value
}

export function TearTicket({
  children,
  stub,
  torn,
  defaultTorn = false,
  onTornChange,
  layout = 'horizontal',
  stampLabel,
  tearLabel,
  disabled = false,
  style,
}: TearTicketProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('tearTicket', englishWords, {
    used: stampLabel,
    tearOffStub: tearLabel,
  })
  const vibrate = useVibration()
  const isRightToLeft = useIsRightToLeft()
  const timeScale = useTimeScale()

  const [storedTorn, setStoredTorn] = useState(defaultTorn)
  const isTorn = torn ?? storedTorn

  const [motion] = useState(function createTicketMotion() {
    return createMotion(isTorn)
  })
  const [tearProgress, setTearProgress] = useState(Number(isTorn))
  const [isTornFromTheEnd, setIsTornFromTheEnd] = useState(false)
  const [isHeld, setIsHeld] = useState(false)
  const [mainBox, setMainBox] = useState<BoxSize | null>(null)
  const [stubBox, setStubBox] = useState<BoxSize | null>(null)

  const grab = useRef({ pageX: 0, pageY: 0, progress: 0 })
  const cameLooseAt = useRef<{ x: number; y: number } | null>(null)
  const hasHandTorn = useRef(false)
  const [isHeldStill, setIsHeldStill] = useState(false)

  // A ticket that is locked or torn under the finger ends the hold.
  if (isHeldStill && (isTorn || disabled)) {
    setIsHeldStill(false)
  }

  const isSideBySide = layout == 'horizontal'
  const isStubFirst = isSideBySide && isRightToLeft
  const isStubReachable = isTorn == false || isHeld

  useEffect(
    function drawEveryStepOfTheTear() {
      const listener = motion.tear.addListener(function showTear({ value }) {
        setTearProgress(value)
      })

      return function stopDrawing() {
        motion.tear.removeListener(listener)
      }
    },
    [motion],
  )

  useEffect(
    function followTorn() {
      if (isTorn == false) {
        bringStubBack(motion, timeScale)
        return
      }

      // In the hand it falls when it is let go.
      if (cameLooseAt.current != null) {
        pressStamp(motion, timeScale).start()
        return
      }

      tearAndDrop(motion, timeScale)
    },
    [isTorn, motion, timeScale],
  )

  // The app may have changed what happens while the stub was held.
  const tearAfterHold = useEffectEvent(function tearAfterHold() {
    tearByHand()
  })

  // Held still it comes off too, for a hand that cannot pull.
  useEffect(
    function tearAfterHolding() {
      if (isHeldStill == false) {
        return
      }

      const holdTimer = setTimeout(tearAfterHold, HOLD_MILLISECONDS)

      return function stopHold() {
        clearTimeout(holdTimer)
      }
    },
    [isHeldStill],
  )

  function tearOff() {
    if (isTorn || disabled) {
      return
    }

    vibrate('success')
    setStoredTorn(true)

    if (onTornChange != null) {
      onTornChange(true)
    }
  }

  function canTakeTouch() {
    return isTorn == false && disabled == false
  }

  function takeStub(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    motion.tear.stopAnimation()
    motion.hand.stopAnimation()
    motion.fall.stopAnimation()
    grab.current = { pageX, pageY, progress: tearProgress }
    cameLooseAt.current = null
    hasHandTorn.current = false
    setIsHeld(true)
    setIsHeldStill(true)
  }

  // An app may refuse, and then the same finger must not ask again.
  function tearByHand() {
    if (hasHandTorn.current) {
      return
    }

    hasHandTorn.current = true
    tearOff()
  }

  function pullStub(event: GestureResponderEvent) {
    const x = event.nativeEvent.pageX - grab.current.pageX
    const y = event.nativeEvent.pageY - grab.current.pageY

    if (Math.hypot(x, y) > STILL_REACH) {
      setIsHeldStill(false)
    }

    if (cameLooseAt.current != null) {
      motion.hand.setValue({
        x: x - cameLooseAt.current.x,
        y: y - cameLooseAt.current.y,
      })
      return
    }

    const pull = readPull({
      movedRight: x,
      movedDown: y,
      isSideBySide,
      isRightToLeft,
    })
    const progress = Math.min(grab.current.progress + readPullProgress(pull), 1)

    if (progress < SIDE_IS_CHOSEN_AT) {
      setIsTornFromTheEnd(pull.along < -SIDEWAYS_START)
    }

    motion.tear.setValue(progress)

    if (progress == 1) {
      cameLooseAt.current = { x, y }
      tearByHand()
    }
  }

  function letGo() {
    const isLoose = cameLooseAt.current != null

    cameLooseAt.current = null
    setIsHeld(false)
    setIsHeldStill(false)

    if (isLoose && isTorn) {
      dropStub(motion, timeScale).start()
      return
    }

    // It came off while it was held, and is already falling.
    if (isTorn) {
      return
    }

    if (grab.current.progress == 0 && tearProgress < TAP_LIMIT) {
      hintAtTear(motion, timeScale)
      return
    }

    // When the app agrees that it is torn, that movement takes over from here.
    bringStubBack(motion, timeScale)

    if (isLoose == false && tearProgress >= FAR_ENOUGH) {
      tearByHand()
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      tearOff()
    }
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      tearOff()
    }
  }

  function rememberMainBox(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setMainBox({ width, height })
  }

  function rememberStubBox(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setStubBox({ width, height })
  }

  const isMeasured = mainBox != null && stubBox != null
  const mainPlace = describePlace(mainBox, isStubFirst == false)
  const stubPlace = describePlace(stubBox, isStubFirst)
  const tear = readTear({ progress: tearProgress, length: stubPlace.length })

  function describePlace(
    box: BoxSize | null,
    areDotsAtTheEnd: boolean,
  ): PaperPlace {
    return {
      ...readPaperSize(box, isSideBySide),
      isSideBySide,
      areDotsAtTheEnd,
      isTornFromTheEnd,
    }
  }

  return (
    <View style={[looks.frame, isSideBySide && looks.sideBySide, style]}>
      {isMeasured == false && <View style={looks.uncutPaper} />}

      <Animated.View
        onLayout={rememberMainBox}
        style={[
          looks.main,
          isSideBySide && looks.wideMain,
          describeSettling(motion.settle, stubPlace),
        ]}
      >
        {isMeasured && (
          <TicketPaper isStub={false} place={mainPlace} tear={tear} />
        )}

        <Animated.View style={describeUsedContent(motion.stamp)}>
          {children}
        </Animated.View>

        <View
          accessibilityLiveRegion="polite"
          pointerEvents="none"
          style={[looks.stampPlace, describeStampPlace(stubPlace)]}
        >
          {isTorn && isMeasured && (
            <TicketStamp
              label={words.used}
              room={readStampRoom(stubPlace)}
              stamp={motion.stamp}
            />
          )}
        </View>
      </Animated.View>

      <Animated.View
        aria-hidden={isTorn}
        onLayout={rememberStubBox}
        pointerEvents={pickPointerEvents(isStubReachable)}
        style={[looks.stub, describeFlight(motion, stubPlace)]}
      >
        {isMeasured && <TicketPaper isStub place={stubPlace} tear={tear} />}

        <View
          style={[
            looks.stubContent,
            describeStubTurn(stubPlace, tear),
            disabled && looks.disabled,
          ]}
        >
          {stub}
        </View>

        {isStubReachable && (
          <View
            accessibilityActions={[
              { name: 'activate', label: words.tearOffStub },
            ]}
            accessibilityLabel={words.tearOffStub}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            accessible={true}
            onAccessibilityAction={tearOff}
            onKeyDown={handleKeyDown}
            onResponderGrant={takeStub}
            onResponderMove={pullStub}
            onResponderRelease={letGo}
            onResponderTerminate={letGo}
            onResponderTerminationRequest={keepTouch}
            onStartShouldSetResponder={canTakeTouch}
            style={[looks.pullArea, disabled && looks.lockedPullArea]}
            tabIndex={0}
            {...(Platform.OS == 'web' && { onClick: handleWebClick })}
          />
        )}
      </Animated.View>
    </View>
  )
}

function TicketPaper({ place, tear, isStub }: PaperProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  // A paint address breaks on the colons that useId puts in.
  const shadeId = `tear-ticket-shade-${useId().replaceAll(':', '')}`

  let outline = listOutline({
    width: place.width,
    length: place.length,
    corner: design.radiusExtraLarge,
    tornTo: tear.tornTo,
    keepsFibres: isStub,
  })

  if (isStub) {
    outline = outline.map(function bend(point) {
      return bendPoint(point, tear)
    })
  }

  const edge = writePath(outline, place)
  const { width, height } = readBoxSize(place)
  const shadeStart = placeOnScreen({ across: 0, along: place.length }, place)
  const shadeEnd = placeOnScreen(readShadeEnd(place, tear), place)

  return (
    <View pointerEvents="none" style={looks.paper}>
      <Svg
        fill="none"
        height={height + PAPER_ROOM * 2}
        viewBox={`${-PAPER_ROOM} ${-PAPER_ROOM} ${width + PAPER_ROOM * 2} ${height + PAPER_ROOM * 2}`}
        width={width + PAPER_ROOM * 2}
      >
        {SHADOW_WIDTHS.map(function drawShadow(shadowWidth) {
          return (
            <Path
              d={edge}
              key={shadowWidth}
              stroke={design.scrim}
              strokeLinejoin="round"
              strokeOpacity={SHADOW_OPACITY}
              strokeWidth={shadowWidth}
              transform={`translate(0 ${SHADOW_DROP})`}
            />
          )
        })}

        <Path
          d={edge}
          fill={design.card}
          stroke={design.border}
          strokeLinejoin="round"
          strokeWidth={1}
        />

        {isStub && tear.tornTo < place.length && (
          <>
            <Defs>
              <LinearGradient
                gradientUnits="userSpaceOnUse"
                id={shadeId}
                x1={shadeStart.x}
                x2={shadeEnd.x}
                y1={shadeStart.y}
                y2={shadeEnd.y}
              >
                <Stop offset={0} stopColor={design.scrim} stopOpacity={0.4} />
                <Stop offset={1} stopColor={design.scrim} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            <Path
              d={writePath(listBend(place, tear), place)}
              fill={`url(#${shadeId})`}
              fillOpacity={Math.min(tear.radians * SHADE_GROWTH, 1)}
            />

            <Path
              d={writeHoles(place, tear.tornTo)}
              stroke={design.switchTrack}
              strokeLinecap="round"
              strokeWidth={HOLE_WIDTH}
            />
          </>
        )}
      </Svg>
    </View>
  )
}

function TicketStamp({ label, room, stamp }: StampProps) {
  const looks = useLooks(describeLooks)
  const fontSize = pickStampFontSize(label, room - STAMP_EDGES)

  const opacity = stamp.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, 1, 1],
  })

  const scale = stamp.interpolate({
    inputRange: [0, 1],
    outputRange: [1.7, 1],
  })

  return (
    <Animated.View
      style={[
        looks.stampEdge,
        { opacity, transform: [{ rotate: STAMP_TURN }, { scale }] },
      ]}
    >
      <View style={looks.stampInnerEdge}>
        <Text style={[looks.stampLabel, { fontSize }]}>{label}</Text>
      </View>
    </Animated.View>
  )
}

const TEAR_MILLISECONDS = 460
const RETURN_MILLISECONDS = 320
const FALL_MILLISECONDS = 620
const SETTLE_MILLISECONDS = 520
const STAMP_MILLISECONDS = 220
const HINT_MILLISECONDS = 160

const HOLD_MILLISECONDS = 1200
// Even a finger that rests trembles this much, in points.
const STILL_REACH = 6

const FAR_ENOUGH = 0.6
const TAP_LIMIT = 0.04
const HINT_PROGRESS = 0.16
const SIDE_IS_CHOSEN_AT = 0.2
const SIDEWAYS_START = 8

const FALL_DISTANCE = 190
const STAMP_TURN = '-7deg'
const USED_CONTENT_OPACITY = 0.75
// The stamp lies across the torn edge, on paper that never holds words.
const STAMP_ON_PAPER = 12
const STAMP_MARGIN = 14
const STAMP_EDGES = 24

// Room around the drawing, so a turned stub and its shadow are not cut off.
const PAPER_ROOM = 64
const SHADOW_WIDTHS = [2, 5, 9, 14, 20]
const SHADOW_OPACITY = 0.022
const SHADOW_DROP = 3
const SHADE_GROWTH = 5
const HOLE_WIDTH = 3

function createMotion(isTorn: boolean): TicketMotion {
  const end = Number(isTorn)

  return {
    tear: new Animated.Value(end),
    hand: new Animated.ValueXY({ x: 0, y: 0 }),
    fall: new Animated.Value(end),
    settle: new Animated.Value(end),
    stamp: new Animated.Value(end),
  }
}

function bringStubBack(motion: TicketMotion, timeScale: number) {
  const timing = {
    duration: RETURN_MILLISECONDS * timeScale,
    easing: Easing.out(Easing.cubic),
  }
  const useNativeDriver = canUseNativeDriver()

  const comingBack = Animated.parallel([
    Animated.timing(motion.tear, {
      ...timing,
      toValue: 0,
      useNativeDriver: false,
    }),
    Animated.timing(motion.hand, {
      ...timing,
      toValue: { x: 0, y: 0 },
      useNativeDriver,
    }),
    Animated.timing(motion.fall, { ...timing, toValue: 0, useNativeDriver }),
    Animated.timing(motion.settle, { ...timing, toValue: 0, useNativeDriver }),
    Animated.timing(motion.stamp, { ...timing, toValue: 0, useNativeDriver }),
  ])

  comingBack.start()
}

function tearAndDrop(motion: TicketMotion, timeScale: number) {
  const tearing = Animated.timing(motion.tear, {
    toValue: 1,
    duration: TEAR_MILLISECONDS * timeScale,
    easing: Easing.inOut(Easing.quad),
    useNativeDriver: false,
  })

  const leaving = Animated.sequence([
    tearing,
    Animated.parallel([
      dropStub(motion, timeScale),
      pressStamp(motion, timeScale),
    ]),
  ])

  leaving.start()
}

function dropStub(motion: TicketMotion, timeScale: number) {
  const useNativeDriver = canUseNativeDriver()

  return Animated.parallel([
    Animated.timing(motion.fall, {
      toValue: 1,
      duration: FALL_MILLISECONDS * timeScale,
      easing: Easing.in(Easing.quad),
      useNativeDriver,
    }),
    Animated.timing(motion.settle, {
      toValue: 1,
      delay: STAMP_MILLISECONDS * timeScale,
      duration: SETTLE_MILLISECONDS * timeScale,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver,
    }),
  ])
}

function pressStamp(motion: TicketMotion, timeScale: number) {
  return Animated.timing(motion.stamp, {
    toValue: 1,
    delay: STAMP_MILLISECONDS * timeScale,
    duration: STAMP_MILLISECONDS * timeScale,
    easing: Easing.in(Easing.cubic),
    useNativeDriver: canUseNativeDriver(),
  })
}

// A tap lifts the stub a little, which shows that it can be pulled.
function hintAtTear(motion: TicketMotion, timeScale: number) {
  const duration = HINT_MILLISECONDS * timeScale

  const lifting = Animated.sequence([
    Animated.timing(motion.tear, {
      toValue: HINT_PROGRESS,
      duration,
      useNativeDriver: false,
    }),
    Animated.timing(motion.tear, {
      toValue: 0,
      duration: duration * 2,
      useNativeDriver: false,
    }),
  ])

  lifting.start()
}

function readPaperSize(box: BoxSize | null, isSideBySide: boolean): PaperSize {
  if (box == null) {
    return { width: 1, length: 1 }
  }

  if (isSideBySide) {
    return { width: box.width, length: box.height }
  }

  return { width: box.height, length: box.width }
}

function readBoxSize({ width, length, isSideBySide }: PaperPlace): BoxSize {
  if (isSideBySide) {
    return { width, height: length }
  }

  return { width: length, height: width }
}

// The words on the stub stay flat and turn with its middle.
function describeStubTurn(place: PaperPlace, tear: Tear) {
  const middle = { across: place.width / 2, along: place.length / 2 }
  const turnedMiddle = turnPoint(middle, tear)
  const from = placeOnScreen(middle, place)
  const to = placeOnScreen(turnedMiddle, place)
  const degrees = readTurnDegrees(tear.radians, place)

  return {
    transform: [
      { translateX: to.x - from.x },
      { translateY: to.y - from.y },
      { rotate: `${degrees}deg` },
    ],
  }
}

function describeFlight({ hand, fall }: TicketMotion, place: PaperPlace) {
  const furtherDegrees = readTurnDegrees(FALL_RADIANS, place)

  const opacity = fall.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1, 0],
  })

  const translateY = fall.interpolate({
    inputRange: [0, 1],
    outputRange: [0, FALL_DISTANCE],
  })

  const rotate = fall.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${furtherDegrees}deg`],
  })

  return {
    opacity,
    transform: [
      { translateX: hand.x },
      { translateY: hand.y },
      { translateY },
      { rotate },
    ],
  }
}

// Beside a horizontal ticket the stamp fills the place of the stub. Below a
// vertical one it is lower than the stub was, so both move toward the middle.
function describeSettling(settle: Animated.Value, stubPlace: PaperPlace) {
  if (stubPlace.isSideBySide) {
    return null
  }

  const translateY = settle.interpolate({
    inputRange: [0, 1],
    outputRange: [0, stubPlace.width / 3],
  })

  return { transform: [{ translateY }] }
}

function describeStampPlace(stubPlace: PaperPlace): ViewStyle {
  if (stubPlace.isSideBySide) {
    return {
      top: 0,
      bottom: 0,
      start: '100%',
      width: readStampRoom(stubPlace),
      marginStart: -STAMP_ON_PAPER,
      alignItems: 'flex-start',
      justifyContent: 'center',
    }
  }

  return {
    top: '100%',
    start: STAMP_MARGIN,
    end: STAMP_MARGIN,
    marginTop: -STAMP_ON_PAPER / 2,
    alignItems: 'flex-end',
  }
}

function readStampRoom(stubPlace: PaperPlace): number {
  if (stubPlace.isSideBySide) {
    return stubPlace.width + STAMP_ON_PAPER
  }

  return stubPlace.length - STAMP_MARGIN * 2
}

function describeUsedContent(stamp: Animated.Value) {
  const opacity = stamp.interpolate({
    inputRange: [0, 1],
    outputRange: [1, USED_CONTENT_OPACITY],
  })

  return { opacity }
}

function pickPointerEvents(isReachable: boolean): 'none' | 'auto' {
  if (isReachable) {
    return 'auto'
  }

  return 'none'
}

function keepTouch() {
  return false
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const FALL_RADIANS = 0.5

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // The stub falls in front of what comes after the ticket.
    frame: {
      alignSelf: 'stretch',
      zIndex: 1,
    },
    sideBySide: {
      flexDirection: 'row',
    },
    // Until the ticket is measured, and on a page built ahead of time.
    uncutPaper: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.card,
    },
    main: {
      justifyContent: 'center',
      padding: PAPER_PADDING,
    },
    wideMain: {
      flex: 1,
    },
    stub: {
      minWidth: 88,
      minHeight: 72,
      userSelect: 'none',
    },
    stubContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: PAPER_PADDING,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    paper: {
      position: 'absolute',
      top: -PAPER_ROOM,
      left: -PAPER_ROOM,
    },
    pullArea: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusExtraLarge,
      cursor: 'pointer',
      ...neverScrolls,
    },
    lockedPullArea: {
      cursor: 'auto',
    },
    stampPlace: {
      position: 'absolute',
    },
    stampEdge: {
      padding: 2,
      borderWidth: 2,
      borderColor: design.primaryInk,
      borderRadius: Math.min(design.radiusMedium, 8),
    },
    stampInnerEdge: {
      paddingVertical: 4,
      paddingHorizontal: 7,
      borderWidth: 1,
      borderColor: design.primaryInk,
      borderRadius: Math.min(design.radiusMedium, 5),
    },
    stampLabel: {
      color: design.primaryInk,
      fontVariant: ['tabular-nums'],
      fontWeight: '800',
      letterSpacing: 1,
      textAlign: 'center',
      textTransform: 'uppercase',
    },
  })

  return looks
}

const PAPER_PADDING = 18

prepareLooks(describeLooks)
