import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import {
  Animated,
  AppState,
  type AppStateStatus,
  type ColorValue,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type KeyUpEvent,
  type LayoutChangeEvent,
  Platform,
  type PointerEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { AnimatedText } from '../design/text'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { readPoints } from '../device/read-points'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { PeekLens, pickLensDiameter, usePeekLens } from './peek-lens'
import {
  countWords,
  describeSoftShapes,
  type PeekPoint,
  type PeekWord,
  readWordsDirection,
  splitIntoLines,
  writeWordWithSpace,
} from './peek-words'

interface PeekControlWords {
  hidden: string
  reveal: string
  hide: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    peek: PeekControlWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  hidden: 'Hidden',
  reveal: 'Reveal',
  hide: 'Hide',
}

interface PeekProps {
  label: string
  children: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  textStyle?: StyleProp<TextStyle>
  hiddenLabel?: string
  revealLabel?: string
  hideLabel?: string
  style?: StyleProp<ViewStyle>
}

interface PeekTouch {
  start: PeekPoint
  startTime: number
  hasMoved: boolean
}

interface SecretWordProps {
  word: PeekWord
  wordCount: number
  color: ColorValue
  textLook: StyleProp<TextStyle>
  sharpness: Animated.Value
}

interface SoftWordProps {
  word: PeekWord
  color: ColorValue
}

export function Peek({
  label,
  children: secret,
  open,
  defaultOpen = false,
  onOpenChange,
  textStyle,
  hiddenLabel,
  revealLabel,
  hideLabel,
  style,
}: PeekProps) {
  const words = useWords('peek', englishWords, {
    hidden: hiddenLabel,
    reveal: revealLabel,
    hide: hideLabel,
  })
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const flatTextStyle = StyleSheet.flatten(textStyle) ?? {}
  const color = flatTextStyle.color ?? design.foreground
  const fontSize = readPoints(flatTextStyle.fontSize, design.bodySize)
  const usualLineHeight = Math.round(fontSize * 1.3)
  const lineHeight = readPoints(flatTextStyle.lineHeight, usualLineHeight)

  const textLook = [textStyle, { color, fontSize, lineHeight }]
  const lines = splitIntoLines(secret)
  const wordCount = countWords(lines)
  const direction = readWordsDirection(secret)

  const [blockSize, setBlockSize] = useState({ width: 0, height: 0 })
  const hasManyLines = blockSize.height > lineHeight * 1.5
  const lens = usePeekLens({ blockSize, lineHeight })
  const lensDiameter = pickLensDiameter(lineHeight)

  const [wasOpenedByPress, setWasOpenedByPress] = useState(false)
  const touch = useRef<PeekTouch | null>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const wasPeekAtLift = useRef(false)
  const shouldHideAtOnce = useRef(false)
  const keyRevealTime = useRef<number | null>(null)

  const [sharpness] = useState(function createSharpness() {
    return new Animated.Value(Number(isOpen))
  })

  useEffect(
    function sharpenOrBlurWords() {
      let milliseconds = REVEAL_MILLISECONDS * timeScale

      if (shouldHideAtOnce.current) {
        milliseconds = 0
      }

      shouldHideAtOnce.current = false

      const sharpening = Animated.timing(sharpness, {
        toValue: Number(isOpen),
        duration: milliseconds,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      sharpening.start()
    },
    [isOpen, sharpness, timeScale],
  )

  useEffect(function stopHoldWhenGone() {
    return function stopHold() {
      clearTimeout(holdTimer.current)
    }
  }, [])

  // The app switcher takes its picture at once, so nothing fades here.
  const hideWhenAppLeaves = useEffectEvent(function hideWhenAppLeaves(
    appState: AppStateStatus,
  ) {
    if (appState == 'active') {
      return
    }

    lens.putAway()

    if (isOpen) {
      shouldHideAtOnce.current = true
      changeOpen(false)
    }
  })

  useEffect(function followAppState() {
    const subscription = AppState.addEventListener('change', hideWhenAppLeaves)

    return function stopFollowing() {
      subscription.remove()
    }
  }, [])

  function rememberBlockSize(event: LayoutChangeEvent) {
    setBlockSize(event.nativeEvent.layout)
  }

  function changeByPress(isNowOpen: boolean) {
    lens.putAway()
    setWasOpenedByPress(isNowOpen)
    changeOpen(isNowOpen)
  }

  function toggle() {
    changeByPress(isOpen == false)
  }

  function peekAt(point: PeekPoint, lift: number) {
    if (isOpen) {
      return
    }

    lens.move(point, lift)
    lens.takeOut()
  }

  // A finger covers what it touches, so its lens floats above it.
  function peekAboveFinger(point: PeekPoint) {
    clearTimeout(holdTimer.current)
    peekAt(point, lensDiameter / 2 + FINGER_ROOM)
  }

  function startTouch(point: PeekPoint) {
    touch.current = { start: point, startTime: Date.now(), hasMoved: false }
    clearTimeout(holdTimer.current)

    holdTimer.current = setTimeout(function peekAfterShortHold() {
      peekAboveFinger(point)
    }, HOLD_MILLISECONDS)
  }

  function followTouch(point: PeekPoint) {
    if (touch.current == null) {
      return
    }

    const movedAcross = Math.abs(point.x - touch.current.start.x)
    const movedDown = Math.abs(point.y - touch.current.start.y)

    if (Math.max(movedAcross, movedDown) > DRAG_START_DISTANCE) {
      touch.current.hasMoved = true
    }

    if (lens.isOut.current || movedAcross > DRAG_START_DISTANCE) {
      peekAboveFinger(point)
    }
  }

  function endTouch() {
    wasPeekAtLift.current =
      lens.isOut.current && isSlowTap(touch.current) == false
    touch.current = null
    clearTimeout(holdTimer.current)
    lens.putAway()
  }

  // A press shows all the words, but not the press that ends a peek.
  function toggleUnlessPeeking() {
    if (wasPeekAtLift.current) {
      wasPeekAtLift.current = false
      return
    }

    toggle()
  }

  const phoneTouches = {
    onStartShouldSetResponder: takeTouch,
    onResponderGrant: function startPhoneTouch(event: GestureResponderEvent) {
      startTouch(readTouchPoint(event))

      // On Android this keeps the page from scrolling under the finger.
      return true
    },
    onResponderMove: function followPhoneTouch(event: GestureResponderEvent) {
      followTouch(readTouchPoint(event))
    },
    onResponderRelease: function endPhoneTouch() {
      endTouch()
      toggleUnlessPeeking()
    },
    onResponderTerminate: endTouch,
    onResponderTerminationRequest: function giveTouchToScrolling() {
      return lens.isOut.current == false
    },
  }

  const webPointers = {
    onPointerDown: function startWebTouch(event: PointerEvent) {
      wasPeekAtLift.current = false

      if (event.nativeEvent.pointerType != 'mouse') {
        startTouch(readPointerPoint(event))
      }
    },
    onPointerMove: function followPointer(event: PointerEvent) {
      const point = readPointerPoint(event)

      if (event.nativeEvent.pointerType == 'mouse') {
        peekAt(point, lensDiameter * MOUSE_LIFT_SHARE)
        return
      }

      followTouch(point)
    },
    onPointerUp: function endWebTouch(event: PointerEvent) {
      if (event.nativeEvent.pointerType != 'mouse') {
        endTouch()
      }
    },
    onPointerCancel: endTouch,
    onPointerLeave: lens.putAway,
    onClick: toggleUnlessPeeking,
  }

  // A short press of the key keeps the words open, a long one only shows them
  // while the key is down.
  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat) {
      return
    }

    keyRevealTime.current = null

    if (isOpen == false) {
      keyRevealTime.current = event.timeStamp
    }

    toggle()
  }

  function handleKeyUp(event: KeyUpEvent) {
    if (keyRevealTime.current == null) {
      return
    }

    const heldMilliseconds = event.timeStamp - keyRevealTime.current

    keyRevealTime.current = null

    if (heldMilliseconds > KEY_HOLD_MILLISECONDS) {
      changeByPress(false)
    }
  }

  function writeButtonWords() {
    if (isOpen) {
      return `${label}, ${secret}. ${words.hide}`
    }

    return `${words.hidden}, ${label}. ${words.reveal}`
  }

  function pickSpokenWords() {
    if (isOpen && wasOpenedByPress) {
      return secret
    }

    return ''
  }

  return (
    <View style={[lens.isDrawn && looks.inFront, style]}>
      <View
        accessibilityActions={[{ name: 'activate' }]}
        accessibilityLabel={writeButtonWords()}
        accessibilityRole="button"
        accessible
        dir={direction}
        hitSlop={TOUCH_ROOM}
        onAccessibilityAction={toggle}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onLayout={rememberBlockSize}
        style={[
          looks.block,
          // The words can be read on every ground, so the ring takes their color.
          { outlineColor: color },
          hasManyLines && looks.keepsEveryDrag,
          pickPhoneDirection(direction),
        ]}
        tabIndex={0}
        {...(Platform.OS == 'web' && webPointers)}
        {...(Platform.OS != 'web' && phoneTouches)}
      >
        <View aria-hidden pointerEvents="none">
          {lines.map(function renderLine(line) {
            return (
              <View
                key={line.id}
                style={[looks.line, { minHeight: lineHeight }]}
              >
                {line.words.map(function renderWord(word) {
                  return (
                    <SecretWord
                      color={color}
                      key={word.id}
                      sharpness={sharpness}
                      textLook={textLook}
                      word={word}
                      wordCount={wordCount}
                    />
                  )
                })}
              </View>
            )
          })}
        </View>

        {lens.isDrawn && (
          <PeekLens
            blockSize={blockSize}
            diameter={lensDiameter}
            lines={lines}
            position={lens.position}
            textLook={textLook}
          />
        )}
      </View>

      <Announcement words={pickSpokenWords()} />
    </View>
  )
}

// The real words hold the room from the start, unseen, so nothing moves when
// they sharpen.
function SecretWord({
  word,
  wordCount,
  color,
  textLook,
  sharpness,
}: SecretWordProps) {
  // The words sharpen one after the other, like a glance along the line.
  const startShare = (word.place / wordCount) * (1 - WORD_SHARE)
  const wordSharpness = sharpness.interpolate({
    inputRange: [startShare, startShare + WORD_SHARE],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const softness = wordSharpness.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  })

  return (
    <View>
      <AnimatedText style={[textLook, { opacity: wordSharpness }]}>
        {writeWordWithSpace(word)}
      </AnimatedText>

      <Animated.View style={[StyleSheet.absoluteFill, { opacity: softness }]}>
        <SoftWord color={color} word={word} />
      </Animated.View>
    </View>
  )
}

function SoftWord({ word, color }: SoftWordProps) {
  const looks = useLooks(describeLooks)
  // A paint address breaks on the colons that useId puts in.
  const paintId = `peek-soft-${useId().replaceAll(':', '')}`
  const shapes = describeSoftShapes(word.text.length)

  // One unit is one letter wide, whatever the size of the words.
  const wordWidth = word.text.length + readSpaceWidth(word)
  const drawnWidth = wordWidth + SHAPE_OVERHANG * 2
  const drawingPlace = {
    start: writePercent(-SHAPE_OVERHANG / wordWidth),
    width: writePercent(drawnWidth / wordWidth),
  }

  return (
    <View style={[looks.softWord, drawingPlace]}>
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox={`${-SHAPE_OVERHANG} 0 ${drawnWidth} 1`}
        width="100%"
      >
        <Defs>
          <RadialGradient cx="50%" cy="50%" id={paintId} r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.46} />
            <Stop offset="0.3" stopColor={color} stopOpacity={0.36} />
            <Stop offset="0.6" stopColor={color} stopOpacity={0.14} />
            <Stop offset="0.8" stopColor={color} stopOpacity={0.04} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {shapes.map(function renderShape(shape) {
          return (
            <Ellipse
              cx={shape.middle}
              cy={0.5}
              fill={`url(#${paintId})`}
              fillOpacity={shape.strength}
              key={shape.id}
              rx={0.5 + SHAPE_OVERHANG}
              ry={shape.height}
            />
          )
        })}
      </Svg>
    </View>
  )
}

const REVEAL_MILLISECONDS = 420
const HOLD_MILLISECONDS = 140
const SLOW_TAP_MILLISECONDS = 450
const KEY_HOLD_MILLISECONDS = 400
const DRAG_START_DISTANCE = 6
const FINGER_ROOM = 14
const TOUCH_ROOM = 10
const MOUSE_LIFT_SHARE = 0.12
const WORD_SHARE = 0.55
const SHAPE_OVERHANG = 0.75

function takeTouch() {
  return true
}

// The lens comes out early, so a slow tap has already seen it.
function isSlowTap(touch: PeekTouch | null): boolean {
  if (touch == null || touch.hasMoved) {
    return false
  }

  return Date.now() - touch.startTime < SLOW_TAP_MILLISECONDS
}

// Everything on the words ignores touches, so a point is always measured from
// the corner of the block itself.
function readTouchPoint(event: GestureResponderEvent): PeekPoint {
  const { locationX, locationY } = event.nativeEvent

  return { x: locationX, y: locationY }
}

function readPointerPoint(event: PointerEvent): PeekPoint {
  const { offsetX, offsetY } = event.nativeEvent

  return { x: offsetX, y: offsetY }
}

function readSpaceWidth(word: PeekWord): number {
  if (word.isLastOnLine) {
    return 0
  }

  return 0.5
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}

// The web reads the direction from `dir`, a phone from the style.
function pickPhoneDirection(direction: 'ltr' | 'rtl'): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    inFront: {
      zIndex: 1,
    },
    block: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      borderRadius: design.radiusMedium,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    // Lines below each other also need the drags up and down.
    keepsEveryDrag: neverScrolls,
    line: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    softWord: {
      position: 'absolute',
      top: 0,
      bottom: 0,
    },
  })

  return looks
}

prepareLooks(describeLooks)
