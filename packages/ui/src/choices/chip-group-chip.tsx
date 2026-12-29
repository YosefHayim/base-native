import { type ComponentRef, useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeSyntheticEvent,
  Pressable,
  type PressableProps,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { glideEase } from '../hooks/use-glide'
import { useFadeScale, useTimeScale } from '../hooks/use-reduced-motion'
import { Icon } from '../icons/icon'
import type { ChipGroupChip } from './chip-group-rules'

export type ChipSize = 'sm' | 'md' | 'lg'

interface ChipProps
  extends Pick<PressableProps, 'onPressIn' | 'onPressOut' | 'tabIndex'> {
  // Both belong to one choice of several, where the arrow keys choose.
  ref?: (element: ComponentRef<typeof Pressable> | null) => void
  onKeyDown?: (event: NativeSyntheticEvent<{ key: string }>) => void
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

// It is as wide chosen as it was before, so no other chip ever moves.
export function Chip({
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
  const looks = useLooks(describeLooks)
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
          { minHeight: TOUCH_HEIGHTS[size] },
          isDisabled && looks.disabled,
        ]}
        {...otherEvents}
      >
        <Animated.View
          style={[
            looks.plate,
            { height: PLATE_HEIGHTS[size] },
            isChosen && { transform: [{ scale: readPulseScale(pulse) }] },
            isMuted && looks.plateMuted,
            isPressed && isMarked == false && looks.platePressed,
            isMarked && looks.plateMarked,
          ]}
        >
          {hasOwnFill && <ChipFill isVisible={isChosen} />}

          {chip.icon != null && (
            <View>
              <Icon
                color={wordsLook.color}
                height={ICON_SIZE}
                name={chip.icon}
                width={ICON_SIZE}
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

interface FoldChipProps {
  label: string
  isOpen: boolean
  size: ChipSize
  onPress: () => void
}

// Opens the rest of the chips, and folds them again.
export function FoldChip({ label, isOpen, size, onPress }: FoldChipProps) {
  const looks = useLooks(describeLooks)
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
        style={[looks.touchArea, { minHeight: TOUCH_HEIGHTS[size] }]}
      >
        <View
          style={[
            looks.plate,
            looks.foldPlate,
            { height: PLATE_HEIGHTS[size] },
          ]}
        >
          <Text style={[looks.words, size == 'sm' && looks.smallWords]}>
            {label}
          </Text>
          <Icon
            color="mutedForeground"
            height={ICON_SIZE}
            name={arrow}
            width={ICON_SIZE}
          />
        </View>
      </Pressable>
    </View>
  )
}

function ChipFill({ isVisible }: { isVisible: boolean }) {
  const looks = useLooks(describeLooks)
  const fadeScale = useFadeScale()
  const [strength] = useState(function createStrength() {
    return new Animated.Value(Number(isVisible))
  })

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

  return <Animated.View style={[looks.fill, { opacity: strength }]} />
}

// The chosen chips swell once, all of them together.
export function useRefusalPulse() {
  const timeScale = useTimeScale()
  const [pulse] = useState(function createPulse() {
    return new Animated.Value(0)
  })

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

export const PLATE_HEIGHTS = { sm: 30, md: 36, lg: 42 }

const TOUCH_HEIGHTS = { sm: 44, md: 44, lg: 50 }
// Between the chip and the edge of its touch area stands the ring of the keys.
const RING_ROOM = 4

const ICON_SIZE = 16
const FILL_MILLISECONDS = 140
const PULSE_MILLISECONDS = 380

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    place: {
      maxWidth: '100%',
      minWidth: 44,
    },
    touchArea: {
      justifyContent: 'center',
      marginHorizontal: -RING_ROOM,
      paddingHorizontal: RING_ROOM,
      ...drawInsideRing(design.radiusExtraLarge + RING_ROOM, 2),
    },
    disabled: {
      opacity: 0.4,
    },
    plate: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
      paddingHorizontal: 13,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
    },
    plateMuted: {
      borderStyle: 'dashed',
    },
    platePressed: {
      backgroundColor: design.secondary,
    },
    plateMarked: {
      borderColor: design.transparent,
    },
    foldPlate: {
      borderColor: design.transparent,
      backgroundColor: design.secondary,
    },
    fill: {
      position: 'absolute',
      top: -1,
      bottom: -1,
      start: -1,
      end: -1,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.primary,
    },
    words: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    wordsMuted: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    wordsChosen: {
      flexShrink: 1,
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    smallWords: {
      fontSize: 13,
    },
    count: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    countChosen: {
      color: design.primaryForeground,
      opacity: 0.7,
    },
  })

  return looks
}

prepareLooks(describeLooks)
