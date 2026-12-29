import {
  type ComponentRef,
  type ComponentType,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import type { VoiceOrbState } from './voice-orb-motion'

export type VoiceOrbSize = 'sm' | 'md' | 'lg'

export interface VoiceDrawingProps {
  state?: VoiceOrbState
  defaultState?: VoiceOrbState
  onStateChange?: (nextState: VoiceOrbState) => void
  level?: number
  size?: VoiceOrbSize
  showLabel?: boolean
  idleLabel?: string
  listeningLabel?: string
  thinkingLabel?: string
  speakingLabel?: string
  stopLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

// What a drawing gets from its frame.
export interface DrawingProps {
  state: VoiceOrbState
  level: number
  size: VoiceOrbSize
  // The place on the screen that the drawing fills.
  area: DrawingArea
}

export type DrawingArea = RefObject<ComponentRef<typeof View> | null>

interface VoiceDrawingFrameProps extends VoiceDrawingProps {
  Drawing: ComponentType<DrawingProps>
  // The focus ring follows it, so it never cuts across the drawing.
  shape?: 'round' | 'square'
}

export const DRAWING_SIDES = { sm: 64, md: 136, lg: 224 }

const PRESSED_SIZE = 0.95

const englishWords = {
  tapToTalk: 'Tap to talk',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  // Only heard, with a screen reader.
  stopTalking: 'Stop',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    voiceDrawing: typeof englishWords
  }
}

// The press, the words and the state that the orb and every drawing share.
export function VoiceDrawingFrame({
  Drawing,
  shape = 'round',
  state,
  defaultState = 'idle',
  onStateChange,
  level = 0,
  size = 'md',
  showLabel = true,
  idleLabel,
  listeningLabel,
  thinkingLabel,
  speakingLabel,
  stopLabel,
  disabled = false,
  style,
}: VoiceDrawingFrameProps) {
  const words = useWords('voiceDrawing', englishWords, {
    tapToTalk: idleLabel,
    listening: listeningLabel,
    thinking: thinkingLabel,
    speaking: speakingLabel,
    stopTalking: stopLabel,
  })
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const area = useRef<ComponentRef<typeof View>>(null)
  const [storedState, setStoredState] = useState(defaultState)
  const shownState = state ?? storedState
  const side = DRAWING_SIDES[size]
  const [pressSize] = useState(function createPressSize() {
    return new Animated.Value(1)
  })

  function handlePress() {
    const nextState = pickStateAfterPress(shownState)

    setStoredState(nextState)

    if (onStateChange != null) {
      onStateChange(nextState)
    }
  }

  function shrink() {
    if (isMotionReduced) {
      return
    }

    springTo(pressSize, PRESSED_SIZE)
  }

  function growBack() {
    springTo(pressSize, 1)
  }

  function pickStateLabel() {
    switch (shownState) {
      case 'idle':
        return words.tapToTalk

      case 'listening':
        return words.listening

      case 'thinking':
        return words.thinking

      case 'speaking':
        return words.speaking
    }
  }

  function pickPressLabel() {
    if (shownState == 'idle') {
      return words.tapToTalk
    }

    return words.stopTalking
  }

  useSpokenStateOnIphone(pickStateLabel())

  return (
    <View style={[looks.frame, disabled && looks.disabled, style]}>
      <Pressable
        accessibilityLabel={pickPressLabel()}
        accessibilityRole="button"
        accessibilityState={{ busy: shownState == 'thinking', disabled }}
        disabled={disabled}
        onPress={handlePress}
        onPressIn={shrink}
        onPressOut={growBack}
        ref={area}
        style={[
          looks.pressArea,
          shape == 'square' && looks.squarePressArea,
          { width: side, height: side },
        ]}
      >
        <Animated.View
          style={[looks.layer, { transform: [{ scale: pressSize }] }]}
        >
          <Drawing area={area} level={level} size={size} state={shownState} />
        </Animated.View>
      </Pressable>

      <Text
        accessibilityLiveRegion="polite"
        style={[looks.label, showLabel == false && looks.labelForReader]}
      >
        {pickStateLabel()}
      </Text>
    </View>
  )
}

// Browsers and Android read the changed words by themselves. An iPhone does not.
function useSpokenStateOnIphone(stateLabel: string) {
  const spokenLabel = useRef(stateLabel)

  useEffect(
    function speakNewState() {
      if (Platform.OS != 'ios' || spokenLabel.current == stateLabel) {
        return
      }

      spokenLabel.current = stateLabel
      AccessibilityInfo.announceForAccessibility(stateLabel)
    },
    [stateLabel],
  )
}

export function pickStateAfterPress(state: VoiceOrbState): VoiceOrbState {
  if (state == 'idle') {
    return 'listening'
  }

  return 'idle'
}

function springTo(pressSize: Animated.Value, toValue: number) {
  const spring = Animated.spring(pressSize, {
    toValue,
    speed: 28,
    bounciness: 8,
    useNativeDriver: canUseNativeDriver(),
  })

  spring.start()
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignItems: 'center',
      gap: design.actionGap,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    pressArea: {
      borderRadius: 999,
    },
    squarePressArea: {
      borderRadius: design.radiusLarge,
    },
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlign: 'center',
    },
    labelForReader: {
      position: 'absolute',
      opacity: 0,
    },
  })

  return looks
}

prepareLooks(describeLooks)
