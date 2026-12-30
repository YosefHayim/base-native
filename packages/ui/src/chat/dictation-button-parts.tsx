// How the microphone button works. How it looks is in dictation-button.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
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

import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  addHeardWords,
  isWrittenByHand,
  limitLevel,
  willStopOnRelease,
} from './dictation-button-rules'
import {
  type DictationWords,
  englishDictationWords,
} from './dictation-button-words'

export interface DictationButtonProps {
  // The text of the field, and how to change it.
  text: string
  onChangeText: (text: string) => void
  // Everything heard since it started listening, and how loud it is now.
  heardWords: string
  level: number
  listening?: boolean
  onListeningChange?: (isListening: boolean) => void
  label?: string
  words?: SomeWords<DictationWords>
  // Gives its room to the text while somebody writes by hand.
  hidesWhileTyping?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface DictationBoxProps extends DictationButtonProps {
  boxStyle: StyleProp<ViewStyle>
  snugStyle: StyleProp<ViewStyle>
  // How wide it is where it makes room for the text.
  snugWidth: number
  children: ReactNode
}

interface DictationState {
  words: DictationWords
  isListening: boolean
  disabled: boolean
  voice: Animated.Value
  glow: Animated.Value
  startPress: (event: GestureResponderEvent) => void
  endPress: (event: GestureResponderEvent) => void
  handlePress: () => void
  cancelByEscape: (event: KeyDownEvent) => void
}

interface DictationWavesProps {
  style: StyleProp<ViewStyle>
  // How strong the waves are, and how far they reach at the loudest.
  opacity: number
  largestScale: number
}

interface DictationPressProps {
  style: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface DictationLightProps {
  style: StyleProp<ViewStyle>
}

interface DictationDrawingProps {
  children: (drawing: { isListening: boolean }) => ReactNode
}

interface DictationVoiceProps {
  style: StyleProp<ViewStyle>
  // How far it rises at the loudest.
  height: number
}

const VOICE_MILLISECONDS = 110
const GLOW_MILLISECONDS = 180

const SharedDictation = createContext<DictationState | null>(null)

function useDictation(): DictationState {
  const dictation = useContext(SharedDictation)

  if (dictation == null) {
    throw new Error('A part of the microphone has to be inside DictationBox.')
  }

  return dictation
}

export function DictationBox({
  text,
  onChangeText,
  heardWords,
  level,
  listening,
  onListeningChange,
  label,
  words: passedWords,
  hidesWhileTyping = false,
  disabled = false,
  style,
  entrance,
  boxStyle,
  snugStyle,
  snugWidth,
  children,
}: DictationBoxProps) {
  const words = useWords('dictationButton', englishDictationWords, {
    ...passedWords,
    dictate: label ?? passedWords?.dictate,
  })
  const timeScale = useTimeScale()
  const [wantsListening, changeListening] = useOwnValue(
    listening,
    false,
    onListeningChange,
  )
  const isListening = wantsListening && disabled == false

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

  const voice = useAnimatedValue(0)
  const glow = useAnimatedValue(0)
  const presence = useAnimatedValue(1)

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

  const dictation = {
    words,
    isListening,
    disabled,
    voice,
    glow,
    startPress,
    endPress,
    handlePress,
    cancelByEscape,
  }

  let spokenState = ''

  if (isListening) {
    spokenState = words.listening
  }

  const microphone = (
    <View style={boxStyle}>
      <SharedDictation value={dictation}>{children}</SharedDictation>
      <Announcement words={spokenState} />
    </View>
  )

  if (hidesWhileTyping == false) {
    return (
      <Entrance preset={entrance} style={[boxStyle, style]}>
        {microphone}
      </Entrance>
    )
  }

  const width = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [0, snugWidth],
  })

  return (
    <Entrance preset={entrance} style={style}>
      <Animated.View
        aria-hidden={isAway}
        inert={isAway}
        style={[snugStyle, isAway && styles.away, { width, opacity: presence }]}
      >
        {microphone}
      </Animated.View>
    </Entrance>
  )
}

// Spread with the loudness of the voice.
export function DictationWaves({
  style,
  opacity,
  largestScale,
}: DictationWavesProps) {
  const { voice, glow } = useDictation()
  const wavesScale = voice.interpolate({
    inputRange: [0, 1],
    outputRange: [1, largestScale],
  })

  return (
    <Animated.View
      aria-hidden={true}
      pointerEvents="none"
      style={[
        style,
        {
          opacity: Animated.multiply(glow, opacity),
          transform: [{ scale: wavesScale }],
        },
      ]}
    />
  )
}

export function DictationPress({
  style,
  disabledStyle,
  children,
}: DictationPressProps) {
  const dictation = useDictation()
  const { words, isListening, disabled } = dictation
  let shownLabel = words.dictate

  if (isListening) {
    shownLabel = words.stopDictating
  }

  return (
    <Pressable
      accessibilityLabel={shownLabel}
      accessibilityRole="button"
      aria-disabled={disabled}
      aria-selected={isListening}
      disabled={disabled}
      onKeyDown={dictation.cancelByEscape}
      onPress={dictation.handlePress}
      onPressIn={dictation.startPress}
      onPressOut={dictation.endPress}
      style={[style, disabled && disabledStyle]}
    >
      {children}
    </Pressable>
  )
}

// Fades in behind the microphone while it listens.
export function DictationLight({ style }: DictationLightProps) {
  const { glow } = useDictation()

  return <Animated.View style={[style, { opacity: glow }]} />
}

export function DictationDrawing({ children }: DictationDrawingProps) {
  const { isListening } = useDictation()

  return children({ isListening })
}

// Fills the head of the microphone from below.
export function DictationVoice({ style, height }: DictationVoiceProps) {
  const { voice } = useDictation()
  const rise = voice.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0],
  })

  return (
    <Animated.View style={[style, { transform: [{ translateY: rise }] }]} />
  )
}

const styles = StyleSheet.create({
  away: {
    overflow: 'hidden',
    pointerEvents: 'none',
  },
})
