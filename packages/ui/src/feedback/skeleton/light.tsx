import {
  type ComponentRef,
  createContext,
  type RefObject,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import { keepsLeftOnLeft } from '../../device/keeps-left-on-left'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { EndlessMove } from '../../motion/endless-move/endless-move'

interface LitGroup {
  ref: RefObject<ComponentRef<typeof View> | null>
  width: number
}

export const SharedLitGroup = createContext<LitGroup | null>(null)

const PASS_MILLISECONDS = 1200
const PAUSE_MILLISECONDS = 400
const LIGHT_WIDTH = 160
const LIGHT_STRENGTH = 0.7

// One plate's part of the light of its group. It is moved by the place of the
// plate, so all parts together look like one light.
export function SkeletonLight() {
  const design = useDesign()
  const group = useContext(SharedLitGroup)
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const paintId = `plate-light-${useId().replaceAll(':', '')}`
  const ownRef = useRef<ComponentRef<typeof View>>(null)
  const [plateLeft, setPlateLeft] = useState<number | null>(null)
  const groupWidth = group?.width ?? 0

  function rememberPlace() {
    const groupView = group?.ref.current

    if (groupView == null) {
      return
    }

    ownRef.current?.measureLayout(groupView, function keepPlace(left) {
      setPlateLeft(left)
    })
  }

  const stops = useMemo(
    function listPass() {
      if (plateLeft == null) {
        return null
      }

      // It starts where reading starts.
      const beforeGroup = -LIGHT_WIDTH - plateLeft
      const afterGroup = groupWidth - plateLeft
      let from = beforeGroup
      let to = afterGroup

      if (isRightToLeft) {
        from = afterGroup
        to = beforeGroup
      }

      return [
        { translateX: from },
        { translateX: to, milliseconds: PASS_MILLISECONDS },
        { translateX: to, milliseconds: PAUSE_MILLISECONDS },
      ]
    },
    [groupWidth, isRightToLeft, plateLeft],
  )

  if (isMotionReduced) {
    return null
  }

  return (
    <View
      ref={ownRef}
      onLayout={rememberPlace}
      pointerEvents="none"
      // Places are measured from the left, also right to left.
      style={[styles.plate, keepsLeftOnLeft()]}
    >
      {stops != null && (
        <EndlessMove stops={stops} style={styles.light}>
          <Svg height="100%" width="100%">
            <Defs>
              <LinearGradient id={paintId} x1="0" x2="1" y1="0" y2="0">
                <Stop
                  offset="0"
                  stopColor={design.background}
                  stopOpacity={0}
                />
                <Stop
                  offset="0.5"
                  stopColor={design.background}
                  stopOpacity={LIGHT_STRENGTH}
                />
                <Stop
                  offset="1"
                  stopColor={design.background}
                  stopOpacity={0}
                />
              </LinearGradient>
            </Defs>
            <Rect fill={`url(#${paintId})`} height="100%" width="100%" />
          </Svg>
        </EndlessMove>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    ...StyleSheet.absoluteFill,
  },
  light: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: LIGHT_WIDTH,
  },
})
