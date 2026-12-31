import { useEffect, useState } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Icon, type IconName } from '../../icons/icon/icon'
import { ArrowUpIcon } from '../../icons/single/arrow-up-glyph'
import { Text } from '../../words-and-labels/text/text'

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

interface HoverState {
  pressed: boolean
  hovered?: boolean | undefined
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
  const styles = useStyles(createStyles)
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
      styles.plate,
      isCard && styles.card,
      isCard == false && styles.chip,
      hovered && styles.plateTouched,
      pressed && styles.platePressed,
      isPicked && styles.platePicked,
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
      style={[presenceLook, isCard && pickCardPlace(layout, styles)]}
    >
      <Pressable
        accessibilityLabel={writeSpokenWords(suggestion)}
        accessibilityRole="button"
        aria-disabled={isDisabled}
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
  const styles = useStyles(createStyles)

  return (
    <>
      {suggestion.icon != null && (
        <Icon color="mutedForeground" name={suggestion.icon} width={16} />
      )}
      <Text style={styles.title}>{suggestion.title}</Text>
    </>
  )
}

// The arrow comes up when the card is reached: this one will be sent.
function CardFace({ suggestion, arrow }: FaceProps) {
  const styles = useStyles(createStyles)
  const arrowRise = arrow.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
  })
  const arrowLook = { opacity: arrow, transform: [{ translateY: arrowRise }] }

  return (
    <>
      {suggestion.icon != null && (
        <View style={styles.cardIcon}>
          <Icon color="mutedForeground" name={suggestion.icon} width={18} />
        </View>
      )}

      <View style={styles.words}>
        <Text style={styles.title}>{suggestion.title}</Text>
        {suggestion.description != null && (
          <Text style={styles.description}>{suggestion.description}</Text>
        )}
      </View>

      <Animated.View aria-hidden style={[styles.arrow, arrowLook]}>
        <ArrowUpIcon color="foreground" width={16} />
      </Animated.View>
    </>
  )
}

function useMoved(target: number): Animated.Value {
  const timeScale = useTimeScale()
  const progress = useAnimatedValue(target)

  useEffect(
    function moveToTarget() {
      const movement = Animated.timing(progress, {
        toValue: target,
        duration: MOVE_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      movement.start()

      return function stopMovement() {
        movement.stop()
      }
    },
    [progress, target, timeScale],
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      borderWidth: 1,
      borderColor: design.border,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    plateTouched: {
      backgroundColor: design.accent,
    },
    platePressed: {
      backgroundColor: design.secondary,
      transform: [{ scale: 0.98 }],
    },
    platePicked: {
      borderColor: design.primaryInk,
    },
    chip: {
      minHeight: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: design.controlHeight,
    },
    card: {
      flexGrow: 1,
      minHeight: 116,
      padding: 14,
      borderRadius: design.radiusExtraLarge,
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
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * 1.4,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.4,
    },
    arrow: {
      position: 'absolute',
      top: 14,
      end: 14,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickCardPlace(layout: 'row' | 'wrap', styles: Styles) {
  if (layout == 'row') {
    return styles.cardInRow
  }

  return styles.cardInWrap
}

prepareStyles(createStyles)
