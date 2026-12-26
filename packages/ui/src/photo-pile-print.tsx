import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  Image,
  type ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'

import { canUseNativeDriver } from './native-driver'
import type { PileMeasures, PrintPlace } from './photo-pile-places'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export interface PhotoPileItem {
  id: string
  label: string
  description?: string
  source?: ImageSourcePropType
  picture?: ReactNode
}

interface PhotoPrintProps {
  item: PhotoPileItem
  spokenLabel: string
  hint: string
  measures: PileMeasures
  pilePlace: PrintPlace
  fanPlace: PrintPlace
  order: number
  spread: Animated.Value
  pull: Animated.Value
  open: boolean
  dimmed: boolean
  raised: boolean
  tabStop: boolean
  pressRef: Ref<ComponentRef<typeof View>>
  onPress: () => void
  onFocus: () => void
  onBlur: () => void
  onHoverIn: () => void
  onHoverOut: () => void
}

export function PhotoPrint({
  item,
  spokenLabel,
  hint,
  measures,
  pilePlace,
  fanPlace,
  order,
  spread,
  pull,
  open,
  dimmed,
  raised,
  tabStop,
  pressRef,
  onPress,
  onFocus,
  onBlur,
  onHoverIn,
  onHoverOut,
}: PhotoPrintProps) {
  const looks = useLooks(describeLooks)
  const opening = useGlide(open)
  const veil = useGlide(dimmed)
  const rise = useGlide(raised && open == false && dimmed == false)
  const [isStillAbove, setIsStillAbove] = useState(open)

  if (open && isStillAbove == false) {
    setIsStillAbove(true)
  }

  // A print that is put back stays on top until it has landed.
  useEffect(
    function landAfterClosing() {
      if (open) {
        return
      }

      const listening = opening.addListener(function noticeLanding({ value }) {
        if (value < 0.02) {
          setIsStillAbove(false)
        }
      })

      return function stopListening() {
        opening.removeListener(listening)
      }
    },
    [open, opening],
  )

  const closedness = Animated.subtract(1, opening)

  function travel(from: number, to: number) {
    const way = Animated.multiply(spread, to - from)
    const lying = Animated.add(from, way)

    return Animated.multiply(lying, closedness)
  }

  const across = travel(pilePlace.x, fanPlace.x)
  const lifted = Animated.multiply(rise, -12)
  const lyingDown = Animated.add(travel(pilePlace.y, fanPlace.y), lifted)
  const pulled = Animated.multiply(pull, opening)
  const down = Animated.add(lyingDown, pulled)
  const turned = travel(pilePlace.degrees, fanPlace.degrees)

  const rotate = turned.interpolate({
    inputRange: [-90, 90],
    outputRange: ['-90deg', '90deg'],
  })

  const scale = opening.interpolate({
    inputRange: [0, 1],
    outputRange: [measures.restScale, 1],
  })

  const veilOpacity = veil.interpolate({
    inputRange: [0, 1],
    outputRange: [0, VEIL_STRENGTH],
  })

  const place = {
    width: measures.printWidth,
    height: measures.printHeight,
    start: (measures.stageWidth - measures.printWidth) / 2,
    top: (measures.stageHeight - measures.printHeight) / 2,
    zIndex: pickHeight(order, open, isStillAbove),
    transform: [
      { translateX: across },
      { translateY: down },
      { rotate },
      { scale },
    ],
  }

  return (
    <Animated.View pointerEvents="box-none" style={[looks.place, place]}>
      <Pressable
        accessibilityHint={hint}
        accessibilityLabel={spokenLabel}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        aria-hidden={dimmed}
        onBlur={onBlur}
        onFocus={onFocus}
        onHoverIn={onHoverIn}
        onHoverOut={onHoverOut}
        onPress={onPress}
        ref={pressRef}
        style={looks.paper}
        tabIndex={pickTabIndex(tabStop)}
      >
        <View aria-hidden={true} style={looks.window}>
          {item.source != null && (
            <Image
              resizeMode="cover"
              source={item.source}
              style={looks.photo}
            />
          )}
          {item.picture}
        </View>

        <Animated.View
          pointerEvents="none"
          style={[looks.veil, { opacity: veilOpacity }]}
        />
      </Pressable>
    </Animated.View>
  )
}

// Runs from 0 to 1 and back as something becomes true or false.
function useGlide(isOn: boolean): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const [glide] = useState(function createGlide() {
    return new Animated.Value(Number(isOn))
  })

  useEffect(
    function glideToState() {
      const gliding = Animated.timing(glide, {
        toValue: Number(isOn),
        duration: pickMotionMilliseconds(isMotionReduced, GLIDE_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      gliding.start()
    },
    [isOn, isMotionReduced, glide],
  )

  return glide
}

function pickHeight(order: number, isOpen: boolean, isStillAbove: boolean) {
  if (isOpen) {
    return TOP_HEIGHT
  }

  if (isStillAbove) {
    return TOP_HEIGHT - 1
  }

  return order
}

function pickTabIndex(isTabStop: boolean): 0 | -1 {
  if (isTabStop) {
    return 0
  }

  return -1
}

const GLIDE_MILLISECONDS = 340
const TOP_HEIGHT = 100
const VEIL_STRENGTH = 0.68
// Photo paper is white in light and in dark.
const PAPER_COLOR = '#fbfaf7'

function describeLooks(theme: Theme) {
  const paperRadius = Math.min(theme.radiusMedium, 8)

  const looks = StyleSheet.create({
    place: {
      position: 'absolute',
    },
    paper: {
      flex: 1,
      padding: '4.5%',
      backgroundColor: PAPER_COLOR,
      borderRadius: paperRadius,
      boxShadow:
        '0 2px 5px rgba(0, 0, 0, 0.14), 0 12px 30px rgba(0, 0, 0, 0.11)',
    },
    window: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: paperRadius / 3,
      backgroundColor: theme.secondary,
    },
    photo: {
      width: '100%',
      height: '100%',
    },
    veil: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: paperRadius,
      backgroundColor: theme.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
