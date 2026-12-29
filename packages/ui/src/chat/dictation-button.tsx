import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  addHeardWords,
  isWrittenByHand,
  limitLevel,
  willStopOnRelease,
} from './dictation-button-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    dictationButton: DictationWords
  }
}

interface DictationWords {
  dictate: string
  stopDictating: string
  listening: string
}

const englishWords = {
  // Only heard, with a screen reader.
  dictate: 'Dictate',
  stopDictating: 'Stop dictating',
  listening: 'Listening',
}

interface DictationButtonProps {
  // The text of the field, and how to change it.
  text: string
  onChangeText: (text: string) => void
  // Everything heard since it started listening, and how loud it is now.
  heardWords: string
  level: number
  listening?: boolean
  onListeningChange?: (isListening: boolean) => void
  label?: string
  stopLabel?: string
  listeningLabel?: string
  // Gives its room to the text while somebody writes by hand.
  hidesWhileTyping?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function DictationButton({
  text,
  onChangeText,
  heardWords,
  level,
  listening,
  onListeningChange,
  label,
  stopLabel,
  listeningLabel,
  hidesWhileTyping = false,
  disabled = false,
  style,
  entrance,
}: DictationButtonProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('dictationButton', englishWords, {
    dictate: label,
    stopDictating: stopLabel,
    listening: listeningLabel,
  })
  const design = useDesign()
  const timeScale = useTimeScale()
  const [ownListening, setOwnListening] = useState(false)
  const isListening = (listening ?? ownListening) && disabled == false

  const [seenText, setSeenText] = useState(text)
  const [wasListening, setWasListening] = useState(isListening)
  const [isTyped, setIsTyped] = useState(false)

  if (text != seenText) {
    setSeenText(text)
    setIsTyped(isWrittenByHand({ text, wasListening }))
  }

  if (isListening != wasListening) {
    setWasListening(isListening)
  }

  const isAway = hidesWhileTyping && isTyped && isListening == false

  // What stood in the field when it started listening, and what it wrote last.
  const textBefore = useRef(text)
  const writtenText = useRef(text)
  const hasStarted = useRef(false)
  const isTakenOver = useRef(false)
  const press = useRef({
    startedAt: 0,
    wasListening: false,
    isDown: false,
    hasFinger: false,
  })

  const [voice] = useState(function createVoice() {
    return new Animated.Value(0)
  })
  const [glow] = useState(function createGlow() {
    return new Animated.Value(0)
  })
  const [presence] = useState(function createPresence() {
    return new Animated.Value(1)
  })

  function changeListening(isNowListening: boolean) {
    setOwnListening(isNowListening)
    onListeningChange?.(isNowListening)
  }

  useEffect(function followField() {
    if (isListening && hasStarted.current == false) {
      textBefore.current = text
      writtenText.current = text
      isTakenOver.current = false
    }

    hasStarted.current = isListening

    if (isListening == false || isTakenOver.current) {
      return
    }

    // Somebody who starts typing or sends the message has taken over. An app
    // can need a moment to stop, and what it still hears then is left out.
    if (text != writtenText.current) {
      isTakenOver.current = true
      changeListening(false)
    }
  })

  useEffect(
    function writeHeardWords() {
      if (isListening == false || isTakenOver.current || heardWords == '') {
        return
      }

      const nextText = addHeardWords(textBefore.current, heardWords)

      if (nextText != writtenText.current) {
        writtenText.current = nextText
        onChangeText(nextText)
      }
    },
    [heardWords, isListening, onChangeText],
  )

  useEffect(
    function followVoice() {
      const change = Animated.timing(voice, {
        toValue: Number(isListening) * limitLevel(level),
        duration: VOICE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()
    },
    [isListening, level, voice, timeScale],
  )

  useEffect(
    function lightUp() {
      const change = Animated.timing(glow, {
        toValue: Number(isListening),
        duration: GLOW_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()
    },
    [glow, isListening, timeScale],
  )

  useEffect(
    function makeRoom() {
      const change = Animated.timing(presence, {
        toValue: Number(isAway == false),
        duration: GLOW_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        // The width moves along, and that cannot run outside JavaScript.
        useNativeDriver: false,
      })

      change.start()
    },
    [isAway, presence, timeScale],
  )

  // The times come from the finger itself, so a busy app can't make a tap long.
  function startPress(event: GestureResponderEvent) {
    press.current = {
      startedAt: event.timeStamp,
      wasListening: isListening,
      isDown: true,
      hasFinger: true,
    }

    // At once, so the first word isn't lost while the finger is still down.
    if (isListening == false) {
      changeListening(true)
    }
  }

  function endPress(event: GestureResponderEvent) {
    const { startedAt, wasListening, isDown } = press.current

    press.current.isDown = false

    if (isDown == false) {
      return
    }

    const heldMilliseconds = event.timeStamp - startedAt

    if (willStopOnRelease({ wasListening, heldMilliseconds })) {
      changeListening(false)
    }
  }

  // A screen reader presses without a finger going down first. A finger has
  // already started and stopped it above.
  function handlePress() {
    if (press.current.hasFinger) {
      press.current.hasFinger = false
      return
    }

    changeListening(isListening == false)
  }

  function cancelByEscape(event: KeyDownEvent) {
    if (event.nativeEvent.key != 'Escape' || isListening == false) {
      return
    }

    event.preventDefault()
    changeListening(false)

    // Given back, not typed, so the microphone stays.
    setSeenText(textBefore.current)
    onChangeText(textBefore.current)
  }

  let shownLabel = words.dictate
  let spokenState = ''
  let ink = design.mutedForeground

  if (isListening) {
    shownLabel = words.stopDictating
    spokenState = words.listening
    ink = design.primaryForeground
  }

  const wavesScale = voice.interpolate({
    inputRange: [0, 1],
    outputRange: [1, LARGEST_WAVE],
  })
  const rise = voice.interpolate({
    inputRange: [0, 1],
    outputRange: [CAPSULE_HEIGHT, 0],
  })

  const microphone = (
    <View style={looks.outside}>
      <Animated.View
        aria-hidden={true}
        pointerEvents="none"
        style={[
          looks.waves,
          {
            opacity: Animated.multiply(glow, WAVES_OPACITY),
            transform: [{ scale: wavesScale }],
          },
        ]}
      />

      <Pressable
        accessibilityLabel={shownLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled, selected: isListening }}
        disabled={disabled}
        onKeyDown={cancelByEscape}
        onPress={handlePress}
        onPressIn={startPress}
        onPressOut={endPress}
        style={[looks.button, disabled && looks.disabled]}
      >
        <Animated.View style={[looks.lit, { opacity: glow }]} />

        <View pointerEvents="none" style={looks.microphone}>
          <Svg
            fill="none"
            height={ICON_SIZE}
            viewBox="0 0 24 24"
            width={ICON_SIZE}
          >
            <Path
              d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"
              stroke={ink}
              strokeLinecap="round"
              strokeWidth={1.5}
            />
          </Svg>

          <View style={[looks.capsule, { borderColor: ink }]}>
            <Animated.View
              style={[
                looks.voice,
                { backgroundColor: ink, transform: [{ translateY: rise }] },
              ]}
            />
          </View>
        </View>
      </Pressable>

      <Announcement words={spokenState} />
    </View>
  )

  if (hidesWhileTyping == false) {
    return (
      <Entrance preset={entrance} style={[looks.outside, style]}>
        {microphone}
      </Entrance>
    )
  }

  const width = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [0, readSnugWidth(design)],
  })

  return (
    <Entrance preset={entrance} style={style}>
      <Animated.View
        aria-hidden={isAway}
        inert={isAway}
        style={[looks.snug, isAway && looks.away, { width, opacity: presence }]}
      >
        {microphone}
      </Animated.View>
    </Entrance>
  )
}

const VOICE_MILLISECONDS = 110
const GLOW_MILLISECONDS = 180
const LARGEST_WAVE = 1.55
const WAVES_OPACITY = 0.14
const ICON_SIZE = 22
const SMALLEST_TOUCH_AREA = 44

// The head of the microphone, in the measures of the drawing around it.
const DRAWING_SCALE = ICON_SIZE / 24
const CAPSULE_WIDTH = 7.5 * DRAWING_SCALE
const CAPSULE_HEIGHT = 12.5 * DRAWING_SCALE

// Beside text the empty rim of the button may lie over what is around it.
const SNUG_RIM = 7

function readTouchArea(design: Design): number {
  return Math.max(SMALLEST_TOUCH_AREA, design.controlHeight)
}

function readSnugWidth(design: Design): number {
  return readTouchArea(design) - SNUG_RIM * 2
}

function describeLooks(design: Design) {
  const touchArea = readTouchArea(design)
  const circleInset = (touchArea - design.controlHeight) / 2

  const looks = StyleSheet.create({
    outside: {
      width: touchArea,
      height: touchArea,
    },
    snug: {
      alignItems: 'center',
    },
    away: {
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    waves: {
      position: 'absolute',
      top: circleInset,
      start: circleInset,
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.controlHeight / 2,
      backgroundColor: design.primary,
    },
    button: {
      width: touchArea,
      height: touchArea,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: touchArea / 2,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    lit: {
      position: 'absolute',
      top: circleInset,
      start: circleInset,
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.controlHeight / 2,
      backgroundColor: design.primary,
    },
    microphone: {
      width: ICON_SIZE,
      height: ICON_SIZE,
    },
    capsule: {
      position: 'absolute',
      top: 2.75 * DRAWING_SCALE,
      start: (ICON_SIZE - CAPSULE_WIDTH) / 2,
      width: CAPSULE_WIDTH,
      height: CAPSULE_HEIGHT,
      overflow: 'hidden',
      borderWidth: 1.5 * DRAWING_SCALE,
      borderRadius: CAPSULE_WIDTH / 2,
    },
    voice: {
      width: '100%',
      height: '100%',
    },
  })

  return looks
}

prepareLooks(describeLooks)
