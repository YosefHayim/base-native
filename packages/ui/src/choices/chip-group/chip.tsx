// How one chip works. How it looks is in chip-group.tsx.
import { type ComponentRef, useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeSyntheticEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useLocale } from '../../design/locale'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useFadeScale, useTimeScale } from '../../hooks/use-reduced-motion'
import { Icon } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import type { ChipGroupChip } from './rules'

export type ChipSize = 'sm' | 'md' | 'lg'

interface ChipWordsLook extends TextStyle {
  color: string
}

// Every look and size of the chips, as chip-group.tsx writes them.
export interface ChipLooks {
  rows: StyleProp<ViewStyle>
  line: StyleProp<ViewStyle>
  marker: ViewStyle
  place: StyleProp<ViewStyle>
  touchArea: StyleProp<ViewStyle>
  disabled: StyleProp<ViewStyle>
  plate: StyleProp<ViewStyle>
  plateMuted: StyleProp<ViewStyle>
  platePressed: StyleProp<ViewStyle>
  plateMarked: StyleProp<ViewStyle>
  foldPlate: StyleProp<ViewStyle>
  fill: StyleProp<ViewStyle>
  words: ChipWordsLook
  wordsMuted: ChipWordsLook
  wordsChosen: ChipWordsLook
  smallWords: StyleProp<TextStyle>
  count: StyleProp<TextStyle>
  countChosen: StyleProp<TextStyle>
  plateHeights: Record<ChipSize, number>
  touchHeights: Record<ChipSize, number>
  iconSize: number
  markerCorner: number
}

interface ChipProps
  extends Pick<PressableProps, 'onPressIn' | 'onPressOut' | 'tabIndex'> {
  // Both belong to one choice of several, where the arrow keys choose.
  ref?: (element: ComponentRef<typeof Pressable> | null) => void
  onKeyDown?: (event: NativeSyntheticEvent<{ key: string }>) => void
  looks: ChipLooks
  chip: ChipGroupChip
  role: 'radio' | 'checkbox'
  isChosen: boolean
  // The marker below may still be on its way to it.
  isMarked: boolean
  // A travelling marker draws the fill of the chosen one.
  hasOwnFill: boolean
  // The limit is reached, so this one can't be added now.
  isMuted: boolean
  isDisabled: boolean
  size: ChipSize
  pulse: Animated.Value
  onPress: () => void
  onLayout?: (event: LayoutChangeEvent) => void
}

interface FoldChipProps {
  looks: ChipLooks
  label: string
  isOpen: boolean
  size: ChipSize
  onPress: () => void
}

interface ChipFillProps {
  isVisible: boolean
  style: StyleProp<ViewStyle>
}

const FILL_MILLISECONDS = 140
const PULSE_MILLISECONDS = 380

// It is as wide chosen as it was before, so no other chip ever moves.
export function Chip({
  looks,
  chip,
  role,
  isChosen,
  isMarked,
  hasOwnFill,
  isMuted,
  isDisabled,
  size,
  pulse,
  onPress,
  ...events
}: ChipProps) {
  const locale = useLocale()
  const [isPressed, setIsPressed] = useState(false)
  const { onLayout, onPressIn, onPressOut, ...otherEvents } = events
  const shownCount = chip.count?.toLocaleString(locale)
  let spokenWords = chip.label
  let wordsLook = looks.words

  if (shownCount != null) {
    spokenWords = `${chip.label}, ${shownCount}`
  }

  if (isMuted) {
    wordsLook = looks.wordsMuted
  }

  if (isMarked) {
    wordsLook = looks.wordsChosen
  }

  function sinkIn(event: Parameters<NonNullable<typeof onPressIn>>[0]) {
    setIsPressed(true)
    onPressIn?.(event)
  }

  function comeBack(event: Parameters<NonNullable<typeof onPressOut>>[0]) {
    setIsPressed(false)
    onPressOut?.(event)
  }

  return (
    <View style={looks.place} onLayout={onLayout}>
      <Pressable
        accessibilityLabel={spokenWords}
        accessibilityRole={role}
        aria-checked={isChosen}
        aria-disabled={isDisabled}
        disabled={isDisabled}
        onPress={onPress}
        onPressIn={sinkIn}
        onPressOut={comeBack}
        style={[
          looks.touchArea,
          { minHeight: looks.touchHeights[size] },
          isDisabled && looks.disabled,
        ]}
        {...otherEvents}
      >
        <Animated.View
          style={[
            looks.plate,
            { height: looks.plateHeights[size] },
            isChosen && { transform: [{ scale: readPulseScale(pulse) }] },
            isMuted && looks.plateMuted,
            isPressed && isMarked == false && looks.platePressed,
            isMarked && looks.plateMarked,
          ]}
        >
          {hasOwnFill && <ChipFill isVisible={isChosen} style={looks.fill} />}

          {chip.icon != null && (
            <View>
              <Icon
                color={wordsLook.color}
                height={looks.iconSize}
                name={chip.icon}
                width={looks.iconSize}
              />
            </View>
          )}

          <Text
            numberOfLines={1}
            style={[wordsLook, size == 'sm' && looks.smallWords]}
          >
            {chip.label}
          </Text>

          {shownCount != null && (
            <Text
              style={[
                looks.count,
                size == 'sm' && looks.smallWords,
                isMarked && looks.countChosen,
              ]}
            >
              {shownCount}
            </Text>
          )}
        </Animated.View>
      </Pressable>
    </View>
  )
}

// Opens the rest of the chips, and folds them again.
export function FoldChip({
  looks,
  label,
  isOpen,
  size,
  onPress,
}: FoldChipProps) {
  let arrow: 'chevron-down' | 'chevron-up' = 'chevron-down'

  if (isOpen) {
    arrow = 'chevron-up'
  }

  return (
    <View style={looks.place}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={onPress}
        style={[looks.touchArea, { minHeight: looks.touchHeights[size] }]}
      >
        <View
          style={[
            looks.plate,
            looks.foldPlate,
            { height: looks.plateHeights[size] },
          ]}
        >
          <Text style={[looks.words, size == 'sm' && looks.smallWords]}>
            {label}
          </Text>
          <Icon
            color="mutedForeground"
            height={looks.iconSize}
            name={arrow}
            width={looks.iconSize}
          />
        </View>
      </Pressable>
    </View>
  )
}

function ChipFill({ isVisible, style }: ChipFillProps) {
  const fadeScale = useFadeScale()
  const strength = useAnimatedValue(Number(isVisible))

  useEffect(
    function fadeFill() {
      const fading = Animated.timing(strength, {
        toValue: Number(isVisible),
        duration: FILL_MILLISECONDS * fadeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start()

      return function stopFading() {
        fading.stop()
      }
    },
    [fadeScale, isVisible, strength],
  )

  return <Animated.View style={[style, { opacity: strength }]} />
}

// The chosen chips swell once, all of them together.
export function useRefusalPulse() {
  const timeScale = useTimeScale()
  const pulse = useAnimatedValue(0)

  function playPulse() {
    if (timeScale == 0) {
      return
    }

    pulse.setValue(0)

    const swelling = Animated.timing(pulse, {
      toValue: 1,
      duration: PULSE_MILLISECONDS * timeScale,
      easing: glideEase,
      useNativeDriver: canUseNativeDriver(),
    })

    swelling.start()
  }

  return { pulse, playPulse }
}

function readPulseScale(pulse: Animated.Value) {
  return pulse.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [1, 1.06, 1],
  })
}
