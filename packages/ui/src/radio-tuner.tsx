import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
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
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
import { useDirection } from './direction'
import {
  findNearestStation,
  findTunedStation,
  pullToStation,
  readKeyStops,
  readSignal,
  resistAtEnds,
  settleOnStep,
  type TunerStation,
  walkStations,
} from './radio-tuner-scale'
import {
  LINE_GAP,
  NoisyName,
  TunerLamp,
  TunerStrip,
} from './radio-tuner-window'
import { Text } from './text'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export type RadioTunerOption = TunerStation

const englishWords = {
  // Only heard, with a screen reader.
  betweenStations: 'Between stations',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    radioTuner: typeof englishWords
  }
}

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface SharedProps {
  label: string
  min?: number
  max?: number
  step?: number
  majorEvery?: number
  unitLabel?: string
  formatMark?: (position: number) => string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface StationTunerProps extends SharedProps {
  options: readonly RadioTunerOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  betweenLabel?: string
}

interface NumberTunerProps extends SharedProps {
  options?: undefined
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  betweenLabel?: string
}

export type RadioTunerProps = StationTunerProps | NumberTunerProps

interface TunerProps extends SharedProps {
  stations: readonly TunerStation[]
  // Without a station of that id there is nothing to rest on.
  heldPosition: number | null
  onTune: (position: number) => void
  hasNumbersOnly: boolean
  betweenLabel?: string
}

interface TunerReadoutProps {
  position: number
  step: number
  stations: readonly TunerStation[]
  hasNumbersOnly: boolean
  mark: string
  unitLabel: string
}

interface StripRun {
  strip: Animated.Value
  target: number
  step: number
  timeScale: number
  whenThere?: () => void
}

// A strip that runs on tells its place only when it has arrived. "settled" is
// that moment: it is there and still has to tell.
type StripMotion = 'still' | 'pulled' | 'running' | 'settled'

export function RadioTuner(props: RadioTunerProps) {
  if (props.options != null) {
    return <StationTuner {...props} />
  }

  return <NumberTuner {...props} />
}

function StationTuner({
  options,
  value,
  defaultValue = options[0]?.id,
  onValueChange,
  ...tunerProps
}: StationTunerProps) {
  const vibrate = useVibration()
  const [storedId, setStoredId] = useState(defaultValue)
  const heldId = value ?? storedId

  const heldStation = options.find(function isHeld(option) {
    return option.id == heldId
  })

  let heldPosition: number | null = null

  if (heldStation != null) {
    heldPosition = heldStation.position
  }

  function tuneIn(position: number) {
    const station = findNearestStation(position, options)

    if (station == null || station.id == heldId) {
      return
    }

    vibrate('tick')
    setStoredId(station.id)
    onValueChange?.(station.id)
  }

  return (
    <Tuner
      {...tunerProps}
      hasNumbersOnly={false}
      heldPosition={heldPosition}
      onTune={tuneIn}
      stations={options}
    />
  )
}

function NumberTuner({
  options: _noOptions,
  value,
  defaultValue,
  onValueChange,
  ...tunerProps
}: NumberTunerProps) {
  const { min = 0, max = 100, step = 1 } = tunerProps
  const vibrate = useVibration()
  const [storedValue, setStoredValue] = useState(defaultValue ?? min)
  const askedValue = value ?? storedValue
  const heldValue = settleOnStep(askedValue, { min, max, step })
  const lastMoved = useRef(askedValue)

  // New limits can move the value. The app has to hear where to, once.
  useEffect(
    function tellMovedValue() {
      if (askedValue == heldValue || lastMoved.current == heldValue) {
        lastMoved.current = askedValue
        return
      }

      lastMoved.current = heldValue
      setStoredValue(heldValue)
      onValueChange?.(heldValue)
    },
    [askedValue, heldValue, onValueChange],
  )

  function tuneIn(position: number) {
    if (position == heldValue) {
      return
    }

    vibrate('tick')
    setStoredValue(position)
    onValueChange?.(position)
  }

  return (
    <Tuner
      {...tunerProps}
      hasNumbersOnly={true}
      heldPosition={heldValue}
      onTune={tuneIn}
      stations={NO_STATIONS}
    />
  )
}

function Tuner({
  label,
  stations,
  heldPosition,
  onTune,
  hasNumbersOnly,
  min = 0,
  max = 100,
  step = 1,
  majorEvery = 10,
  unitLabel = '',
  formatMark = String,
  betweenLabel,
  disabled = false,
  style,
}: TunerProps) {
  const words = useWords('radioTuner', englishWords, {
    betweenStations: betweenLabel,
  })
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const scale = { min, max, step }

  const [position, setPosition] = useState(heldPosition ?? (min + max) / 2)
  const [motion, setMotion] = useState<StripMotion>('still')
  const [width, setWidth] = useState(300)

  const [strip] = useState(function createStrip() {
    return new Animated.Value(position)
  })

  const lastTold = useRef(heldPosition)
  const drag = useRef({
    // Where the finger has pulled the scale to, before any station holds it.
    pulledPosition: position,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    speed: 0,
    isFollowing: false,
  })

  const tunedPosition = readTunedPosition()
  const isTelling =
    motion == 'pulled' ||
    motion == 'settled' ||
    (motion == 'running' && hasNumbersOnly)

  useEffect(
    function followStrip() {
      const listener = strip.addListener(function showPosition(moved) {
        setPosition(moved.value)
      })

      return function stopFollowingStrip() {
        strip.removeListener(listener)
        strip.stopAnimation()
      }
    },
    [strip],
  )

  useEffect(
    function tellTunedPosition() {
      if (isTelling == false || tunedPosition == null) {
        return
      }

      if (lastTold.current != tunedPosition) {
        lastTold.current = tunedPosition
        onTune(tunedPosition)
      }
    },
    [isTelling, tunedPosition, onTune],
  )

  // One frame later, so the app has taken the news before it is read back.
  useEffect(
    function restAfterTelling() {
      if (motion != 'settled') {
        return
      }

      const frame = requestAnimationFrame(function rest() {
        setMotion('still')
      })

      return function forgetRest() {
        cancelAnimationFrame(frame)
      }
    },
    [motion],
  )

  useEffect(
    function followHeldPosition() {
      if (motion != 'still' || heldPosition == null) {
        return
      }

      lastTold.current = heldPosition

      runStrip({ strip, target: heldPosition, step, timeScale })
    },
    [strip, heldPosition, step, motion, timeScale],
  )

  function readTunedPosition(): number | null {
    if (motion == 'still') {
      return heldPosition
    }

    if (hasNumbersOnly) {
      return settleOnStep(position, scale)
    }

    const tunedStation = findTunedStation(position, stations, step)

    if (tunedStation == null) {
      return null
    }

    return tunedStation.position
  }

  function findRest(place: number): number {
    if (hasNumbersOnly) {
      return settleOnStep(place, scale)
    }

    const nearestStation = findNearestStation(place, stations)

    if (nearestStation == null) {
      return resistAtEnds(place, scale)
    }

    return nearestStation.position
  }

  function arrive() {
    setMotion('settled')
  }

  function runTo(target: number) {
    setMotion('running')
    runStrip({ strip, target, step, timeScale, whenThere: arrive })
  }

  // How far a move of the finger or a press beside the needle goes up the scale.
  function readScaleWay(pixelsRight: number) {
    const way = (pixelsRight / LINE_GAP) * step

    if (isRightToLeft) {
      return -way
    }

    return way
  }

  function canPull() {
    return disabled == false
  }

  function grab(event: GestureResponderEvent) {
    const { pageX, pageY, timestamp } = event.nativeEvent

    drag.current = {
      pulledPosition: position,
      startX: pageX,
      startY: pageY,
      lastX: pageX,
      lastTime: timestamp,
      speed: 0,
      isFollowing: false,
    }

    strip.stopAnimation(function startFrom(stoppedAt) {
      drag.current.pulledPosition = stoppedAt
      setPosition(stoppedAt)
    })
    setMotion('pulled')
  }

  // Every small move counts on its own, so new lines under the finger change
  // only what comes after them.
  function pull(event: GestureResponderEvent) {
    const { pageX, timestamp } = event.nativeEvent
    const movedRight = pageX - drag.current.lastX
    const passed = timestamp - drag.current.lastTime

    if (disabled) {
      takeBack()
      return
    }

    if (passed > 0) {
      drag.current.speed = movedRight / passed
    }

    drag.current.pulledPosition -= readScaleWay(movedRight)
    drag.current.lastX = pageX
    drag.current.lastTime = timestamp

    if (Math.abs(pageX - drag.current.startX) >= SHORTEST_PULL) {
      drag.current.isFollowing = true
    }

    if (drag.current.isFollowing) {
      const inside = resistAtEnds(drag.current.pulledPosition, scale)

      strip.setValue(pullToStation(inside, stations, step))
    }
  }

  function release(event: GestureResponderEvent) {
    const { pageX, pageY, locationX, timestamp } = event.nativeEvent

    if (disabled) {
      takeBack()
      return
    }

    if (drag.current.isFollowing) {
      const rested = timestamp - drag.current.lastTime
      let carriedRight = 0

      if (isMotionReduced == false && rested < RESTED_MILLISECONDS) {
        const thrownRight = drag.current.speed * CARRY_MILLISECONDS

        carriedRight = Math.min(
          Math.max(thrownRight, -FARTHEST_THROW),
          FARTHEST_THROW,
        )
      }

      const lastMove = pageX - drag.current.lastX
      const restOfTheWay = readScaleWay(lastMove + carriedRight)

      runTo(findRest(drag.current.pulledPosition - restOfTheWay))
      return
    }

    // A finger that slid up or down was no press.
    if (Math.abs(pageY - drag.current.startY) >= SHORTEST_PULL) {
      takeBack()
      return
    }

    const pressedAside = readScaleWay(locationX - width / 2)

    runTo(findPressedRest(position, pressedAside))
  }

  // A press beside the needle always goes on, also when the next station is
  // still out of sight.
  function findPressedRest(from: number, pressedAside: number): number {
    const nearestRest = findRest(from + pressedAside)
    const isBesideNeedle = Math.abs(pressedAside / step) > NEEDLE_ROOM_LINES

    if (hasNumbersOnly || nearestRest != from || isBesideNeedle == false) {
      return nearestRest
    }

    const stops = Math.sign(pressedAside)
    const nextStation = walkStations({ stations, position: from, stops })

    if (nextStation == null) {
      return nearestRest
    }

    return nextStation.position
  }

  // The page took the finger to scroll. The strip goes back to what is held.
  function takeBack() {
    setMotion('still')
  }

  // Until the strip follows, the finger may still belong to the scrolling page.
  function mayTakeTouch() {
    return Platform.OS != 'web' && drag.current.isFollowing == false
  }

  function moveBy(stops: number) {
    if (disabled) {
      return
    }

    const from = tunedPosition ?? position
    let target = settleOnStep(from + stops * step, scale)

    if (hasNumbersOnly == false) {
      const station = walkStations({ stations, position: from, stops })

      if (station == null) {
        return
      }

      target = station.position
    }

    strip.stopAnimation()
    setMotion('still')
    onTune(target)
  }

  function handleKeyDown(event: KeyDownEvent) {
    let pageStops = majorEvery

    if (hasNumbersOnly == false) {
      pageStops = STATIONS_PER_PAGE
    }

    const stops = readKeyStops({
      key: event.nativeEvent.key,
      pageStops,
      isRightToLeft,
    })

    if (stops == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    moveBy(stops)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        moveBy(1)
        return

      case 'decrement':
        moveBy(-1)
    }
  }

  function describeTuned() {
    if (tunedPosition == null) {
      return words.betweenStations
    }

    const mark = `${formatMark(tunedPosition)} ${unitLabel}`.trim()
    const station = findNearestStation(tunedPosition, stations)

    if (station == null) {
      return mark
    }

    return `${station.label}, ${mark}`
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeForScreenReader() {
    const text = describeTuned()

    if (Platform.OS == 'web') {
      return { min, max, now: tunedPosition ?? position, text }
    }

    return { text }
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function readLampPower() {
    if (hasNumbersOnly) {
      return 1
    }

    return readSignal(position, stations, step)
  }

  const mark = formatMark(settleOnStep(position, scale))

  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityState={{ disabled }}
      accessibilityValue={describeForScreenReader()}
      accessible={true}
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      onResponderGrant={grab}
      onResponderMove={pull}
      onResponderRelease={release}
      onResponderTerminate={takeBack}
      onResponderTerminationRequest={mayTakeTouch}
      onStartShouldSetResponder={canPull}
      style={[looks.window, disabled && looks.disabled, style]}
      tabIndex={0}
    >
      <View aria-hidden={true} onLayout={rememberWidth} style={looks.inside}>
        <TunerLamp signal={readLampPower()} />
        <TunerReadout
          hasNumbersOnly={hasNumbersOnly}
          mark={mark}
          position={position}
          stations={stations}
          step={step}
          unitLabel={unitLabel}
        />
        <TunerStrip
          formatMark={formatMark}
          isRightToLeft={isRightToLeft}
          majorEvery={majorEvery}
          position={position}
          scale={scale}
          stations={stations}
          width={width}
        />
      </View>
    </View>
  )
}

function TunerReadout({
  position,
  step,
  stations,
  hasNumbersOnly,
  mark,
  unitLabel,
}: TunerReadoutProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()

  if (hasNumbersOnly) {
    return (
      <View style={looks.readout}>
        <NoisyName
          isMotionReduced={isMotionReduced}
          name={mark}
          noisePlace={0}
          signal={1}
        />
        {unitLabel != '' && (
          <Text numberOfLines={1} style={looks.quiet}>
            {unitLabel}
          </Text>
        )}
      </View>
    )
  }

  const station = findNearestStation(position, stations)
  const signal = readSignal(position, stations, step)

  const hasDescriptions = stations.some(function isDescribed({ description }) {
    return description != null
  })

  return (
    <View style={looks.readout}>
      <Text numberOfLines={1} style={looks.quiet}>
        {`${mark} ${unitLabel}`.trim()}
      </Text>
      <NoisyName
        isMotionReduced={isMotionReduced}
        name={station?.label ?? ''}
        noisePlace={position / step}
        signal={signal}
      />
      {hasDescriptions && (
        <Text
          numberOfLines={1}
          style={[looks.quiet, { opacity: signal * signal }]}
        >
          {station?.description ?? ''}
        </Text>
      )}
    </View>
  )
}

const NO_STATIONS: readonly TunerStation[] = []
const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]
const STATIONS_PER_PAGE = 3
const SHORTEST_PULL = 4
// A flick carries the strip this far, in milliseconds of its last speed.
const CARRY_MILLISECONDS = 220
const FARTHEST_THROW = 480
const NEEDLE_ROOM_LINES = 4
// A finger that rested this long before it lifted throws nothing.
const RESTED_MILLISECONDS = 80
const LONGEST_RUN = 1100

// The farther it runs, the longer it takes.
function runStrip({ strip, target, step, timeScale, whenThere }: StripRun) {
  strip.stopAnimation(function runFrom(stoppedAt) {
    const farPixels = (Math.abs(target - stoppedAt) / step) * LINE_GAP
    const milliseconds = Math.min(360 + farPixels, LONGEST_RUN)

    const running = Animated.timing(strip, {
      toValue: target,
      duration: milliseconds * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    })

    running.start(function finishRun({ finished }) {
      if (finished) {
        whenThere?.()
      }
    })
  })
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    window: {
      alignSelf: 'stretch',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    inside: {
      overflow: 'hidden',
      paddingTop: 20,
      paddingBottom: 14,
      gap: 14,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: GLASS_EDGE,
      pointerEvents: 'none',
    },
    readout: {
      alignItems: 'stretch',
      paddingHorizontal: 16,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
  })

  return looks
}

// The strip lies a little behind the glass, so the frame throws a soft shadow in.
const GLASS_EDGE =
  'inset 0 1px 4px rgba(0, 0, 0, 0.16), inset 0 0 0 1px rgba(127, 127, 127, 0.22)'

prepareLooks(describeLooks)
