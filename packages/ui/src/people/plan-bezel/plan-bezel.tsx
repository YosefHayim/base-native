import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import { usePlanArrival } from '../avatar/plan-arrival'
import type { PlanDrawingProps, PlanLook } from '../avatar/plan-look'
import { drawRim } from '../avatar/plan-rim'
import { PlanWarning } from '../avatar/plan-warning'
import { MetalBody, MetalCut, MetalEdges, MetalLight, metals } from './metal'

// The picture is set in worked metal, like the glass of a fine instrument.
export const bezelPlans: PlanLook = {
  name: 'bezel',
  Above: PlanBezel,
}

function PlanBezel(props: PlanDrawingProps) {
  const { state, pattern, color, size, avatarSide } = props
  const { arrival, isMoving } = usePlanArrival(size)

  if (state == 'ended') {
    return <EmptyBezel {...props} />
  }

  if (state == 'paymentFailed') {
    return (
      <>
        <EmptyBezel {...props} />
        <PlanWarning {...props} />
      </>
    )
  }

  const rim = {
    middle: avatarSide / 2,
    bandWidth: Math.max(3, avatarSide * 0.085),
    isHalf: state == 'trial',
  }
  const drawing = { fill: 'none', height: avatarSide, width: avatarSide }
  const body = <MetalBody {...rim} color={color ?? metals[pattern].body} />
  const work = (
    <>
      <MetalCut {...rim} isLarge={size == 'xl'} pattern={pattern} />
      <MetalEdges {...rim} />
    </>
  )

  // A half rim that turns would show its other half.
  if (isMoving == false || rim.isHalf) {
    return (
      <Svg {...drawing}>
        {body}
        <MetalLight {...rim} />
        {work}
      </Svg>
    )
  }

  const rotate = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: ['-110deg', '0deg'],
  })

  // Only the light turns, between the metal and what is cut into it.
  return (
    <>
      <Svg {...drawing}>{body}</Svg>
      <Animated.View style={[styles.layer, { transform: [{ rotate }] }]}>
        <Svg {...drawing}>
          <MetalLight {...rim} />
        </Svg>
      </Animated.View>
      <View style={styles.layer}>
        <Svg {...drawing}>{work}</Svg>
      </View>
    </>
  )
}

function EmptyBezel({ state, avatarSide }: PlanDrawingProps) {
  const design = useDesign()
  const middle = avatarSide / 2
  let lineColor = design.mutedForeground

  if (state == 'paymentFailed') {
    lineColor = design.destructive
  }

  return (
    <Svg fill="none" height={avatarSide} width={avatarSide}>
      <Path
        d={drawRim({ middle, radius: middle - 0.75, isHalf: false })}
        stroke={lineColor}
        strokeWidth={1.5}
      />
    </Svg>
  )
}

const styles = StyleSheet.create({
  layer: StyleSheet.absoluteFill,
})
