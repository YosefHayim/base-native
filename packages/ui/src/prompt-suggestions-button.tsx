import { useEffect, useState } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { Icon, type IconName } from './icon'
import { canUseNativeDriver } from './native-driver'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type PromptSuggestionsVariant = 'chip' | 'card'

export interface PromptSuggestion {
  id: string
  title: string
  description?: string
  icon?: IconName
}

interface SuggestionButtonProps {
  suggestion: PromptSuggestion
  variant: PromptSuggestionsVariant
  layout: 'row' | 'wrap'
  isPicked: boolean
  isLeftOut: boolean
  isDisabled: boolean
  onPress: (suggestion: PromptSuggestion) => void
}

interface FaceProps {
  suggestion: PromptSuggestion
  arrow: Animated.Value
}

interface HoverState extends PressableStateCallbackType {
  hovered?: boolean
}

export function SuggestionButton({
  suggestion,
  variant,
  layout,
  isPicked,
  isLeftOut,
  isDisabled,
  onPress,
}: SuggestionButtonProps) {
  const looks = useLooks(describeLooks)
  const [isReached, setIsReached] = useState(false)
  const presence = useMoved(Number(isLeftOut == false))
  const arrow = useMoved(Number(isReached || isPicked))
  const isCard = variant == 'card'

  function handlePress() {
    onPress(suggestion)
  }

  function handleReach() {
    setIsReached(true)
  }

  function handleLeave() {
    setIsReached(false)
  }

  function pickPlateLook({ pressed, hovered = false }: HoverState) {
    return [
      looks.plate,
      isCard && looks.card,
      isCard == false && looks.chip,
      hovered && looks.plateTouched,
      pressed && looks.platePressed,
      isPicked && looks.platePicked,
    ]
  }

  const presenceLook = {
    opacity: presence.interpolate({
      inputRange: [0, 1],
      outputRange: [LEFT_OUT_INK, 1],
    }),
  }

  return (
    <Animated.View
      role="listitem"
      style={[presenceLook, isCard && pickCardPlace(layout, looks)]}
    >
      <Pressable
        accessibilityLabel={writeSpokenWords(suggestion)}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        disabled={isDisabled}
        onBlur={handleLeave}
        onFocus={handleReach}
        onHoverIn={handleReach}
        onHoverOut={handleLeave}
        onPress={handlePress}
        style={pickPlateLook}
      >
        {isCard && <CardFace arrow={arrow} suggestion={suggestion} />}
        {isCard == false && <ChipFace suggestion={suggestion} />}
      </Pressable>
    </Animated.View>
  )
}

function ChipFace({ suggestion }: Pick<FaceProps, 'suggestion'>) {
  const looks = useLooks(describeLooks)

  return (
    <>
      {suggestion.icon != null && (
        <Icon color="mutedForeground" name={suggestion.icon} width={16} />
      )}
      <Text style={looks.title}>{suggestion.title}</Text>
    </>
  )
}

// The arrow comes up when the card is reached: this one will be sent.
function CardFace({ suggestion, arrow }: FaceProps) {
  const looks = useLooks(describeLooks)
  const arrowRise = arrow.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
  })
  const arrowLook = { opacity: arrow, transform: [{ translateY: arrowRise }] }

  return (
    <>
      {suggestion.icon != null && (
        <View style={looks.cardIcon}>
          <Icon color="mutedForeground" name={suggestion.icon} width={18} />
        </View>
      )}

      <View style={looks.words}>
        <Text style={looks.title}>{suggestion.title}</Text>
        {suggestion.description != null && (
          <Text style={looks.description}>{suggestion.description}</Text>
        )}
      </View>

      <Animated.View aria-hidden style={[looks.arrow, arrowLook]}>
        <Icon color="foreground" name="arrow-up" width={16} />
      </Animated.View>
    </>
  )
}

function useMoved(target: number): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const [progress] = useState(function createProgress() {
    return new Animated.Value(target)
  })

  useEffect(
    function moveToTarget() {
      const movement = Animated.timing(progress, {
        toValue: target,
        duration: pickMotionMilliseconds(isMotionReduced, MOVE_MILLISECONDS),
        useNativeDriver: canUseNativeDriver(),
      })

      movement.start()

      return function stopMovement() {
        movement.stop()
      }
    },
    [progress, target, isMotionReduced],
  )

  return progress
}

function writeSpokenWords({ title, description }: PromptSuggestion): string {
  if (description == null) {
    return title
  }

  return `${title} ${description}`
}

const MOVE_MILLISECONDS = 180
const LEFT_OUT_INK = 0.4
const CARD_WIDTH = 216

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      borderWidth: 1,
      borderColor: theme.border,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
    },
    plateTouched: {
      backgroundColor: theme.accent,
    },
    platePressed: {
      backgroundColor: theme.secondary,
      transform: [{ scale: 0.98 }],
    },
    platePicked: {
      borderColor: theme.primaryInk,
    },
    chip: {
      minHeight: theme.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: theme.controlHeight,
    },
    card: {
      flexGrow: 1,
      minHeight: 116,
      padding: 14,
      borderRadius: theme.radiusExtraLarge,
    },
    cardInRow: {
      width: CARD_WIDTH,
    },
    // Two fit beside each other as soon as there is room for both.
    cardInWrap: {
      flexBasis: 200,
      flexGrow: 1,
    },
    cardIcon: {
      marginBottom: 18,
    },
    words: {
      marginTop: 'auto',
      gap: 2,
    },
    title: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
      lineHeight: theme.labelSize * 1.4,
    },
    description: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: theme.labelSize * 1.4,
    },
    arrow: {
      position: 'absolute',
      top: 14,
      end: 14,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickCardPlace(layout: 'row' | 'wrap', looks: Looks) {
  if (layout == 'row') {
    return looks.cardInRow
  }

  return looks.cardInWrap
}

prepareLooks(describeLooks)
