import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { useDesign } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useTimeScale } from '../../hooks/use-reduced-motion'

// How far the plus stood from both sides of the list when it was let go. Start
// and end, because a phone in a right to left language swaps left and right.
export interface PlusEdges {
  start: number
  end: number
}

interface DropToAddRowProps {
  children: ReactNode
  // How far the row makes way for the gap above it.
  shift: number
  // Changes with the rows. A row that got its new place doesn't travel there.
  placeKey: string
  // The plus grows into this row. Null for a row that was there before.
  unfoldsFrom: PlusEdges | null
  onUnfolded: () => void
  onSizeChange: (event: LayoutChangeEvent) => void
  touches: ViewProps | null
  cardStyle: ViewStyle
  // The plus while it grows into the new row.
  grownPlusStyle: ViewStyle
}

export const PLUS_SIZE = 52

export function DropToAddRow({
  children,
  shift,
  placeKey,
  unfoldsFrom,
  onUnfolded,
  onSizeChange,
  touches,
  cardStyle,
  grownPlusStyle,
}: DropToAddRowProps) {
  const design = useDesign()
  const timeScale = useTimeScale()
  const shownPlaceKey = useRef(placeKey)
  const isUnfolding = unfoldsFrom != null

  const [move] = useState(function createMove() {
    return new Animated.Value(shift)
  })
  const [unfold] = useState(function createUnfold() {
    return new Animated.Value(Number(isUnfolding == false))
  })

  useLayoutEffect(
    function makeWay() {
      if (shownPlaceKey.current != placeKey || timeScale == 0) {
        shownPlaceKey.current = placeKey
        move.stopAnimation()
        move.setValue(shift)
        return
      }

      const makingWay = Animated.spring(move, {
        toValue: shift,
        stiffness: 380 / timeScale,
        damping: 30 / timeScale,
        mass: 0.9,
        useNativeDriver: canUseNativeDriver(),
      })

      makingWay.start()
    },
    [move, placeKey, shift, timeScale],
  )

  const tellUnfolded = useEffectEvent(onUnfolded)

  useEffect(
    function growIntoRow() {
      if (isUnfolding == false) {
        return
      }

      const growing = Animated.timing(unfold, {
        toValue: 1,
        duration: UNFOLD_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      growing.start(function rememberEnd({ finished }) {
        if (finished) {
          tellUnfolded()
        }
      })

      return function stopGrowing() {
        growing.stop()
      }
    },
    [isUnfolding, timeScale, unfold],
  )

  // First the plus becomes as wide as the row, then the words come up in it.
  const wordsLook = {
    opacity: unfold.interpolate({
      inputRange: [0, 0.6, 1],
      outputRange: [0, 0, 1],
    }),
  }

  return (
    <Animated.View
      onLayout={onSizeChange}
      role="listitem"
      style={{ transform: [{ translateY: move }] }}
      {...touches}
    >
      <Animated.View style={[cardStyle, wordsLook]}>{children}</Animated.View>

      {isUnfolding && (
        <Animated.View
          style={[
            grownPlusStyle,
            {
              start: unfold.interpolate({
                inputRange: [0, 0.6, 1],
                outputRange: [unfoldsFrom.start, 0, 0],
              }),
              end: unfold.interpolate({
                inputRange: [0, 0.6, 1],
                outputRange: [unfoldsFrom.end, 0, 0],
              }),
              borderRadius: unfold.interpolate({
                inputRange: [0, 0.6, 1],
                outputRange: [
                  PLUS_SIZE / 2,
                  design.radiusExtraLarge,
                  design.radiusExtraLarge,
                ],
              }),
              opacity: unfold.interpolate({
                inputRange: [0, 0.6, 1],
                outputRange: [1, 1, 0],
              }),
            },
          ]}
        />
      )}
    </Animated.View>
  )
}

const UNFOLD_MILLISECONDS = 560
