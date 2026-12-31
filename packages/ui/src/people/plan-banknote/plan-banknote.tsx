import { useId, useMemo } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { mixColors } from '../../design/mix-colors'
import { usePlanArrival } from '../avatar/plan-arrival'
import type {
  PlanDrawingProps,
  PlanLook,
  PlanPattern,
} from '../avatar/plan-look'
import { drawRim } from '../avatar/plan-rim'
import { PlanWarning } from '../avatar/plan-warning'
import { weaveLines } from './weaves'

// The edge of the picture is printed in fine crossing lines, like money.
export const banknotePlans: PlanLook = {
  name: 'banknote',
  Above: PlanBanknote,
}

// Two inks that run into each other. All of them can be seen on white and on
// black.
const INKS: Readonly<Record<PlanPattern, Inks>> = {
  rays: { first: '#5b55c8', second: '#9a5fb8' },
  lines: { first: '#24789a', second: '#4f8fc4' },
  waves: { first: '#3f6fc0', second: '#6f78c9' },
  marks: { first: '#8a5a9c', second: '#c06f92' },
}

interface Inks {
  first: string
  second: string
}

function PlanBanknote(props: PlanDrawingProps) {
  const design = useDesign()
  const { state, pattern, size, avatarSide } = props
  const { arrival, isMoving } = usePlanArrival(size)
  const isLarge = size == 'xl'
  const isHalf = state == 'trial'
  const reach = Math.max(4.4, avatarSide * 0.125)
  // Room for half a line outside the farthest one.
  const roomAround = reach + 1
  const outerSide = avatarSide + roomAround * 2
  const middle = outerSide / 2
  const innerRadius = avatarSide * 0.49

  const { evenLines, oddLines } = useMemo(
    function weaveOnce() {
      return weaveLines({
        pattern,
        isLarge,
        isHalf,
        middle,
        innerRadius,
        reach,
      })
    },
    [pattern, isLarge, isHalf, middle, innerRadius, reach],
  )

  const plainLine = drawRim({
    middle,
    radius: innerRadius + reach / 2,
    isHalf: false,
  })
  const inks = pickInks(props, design)
  const print = { inks, outerSide, isLarge }
  const place = [styles.around, { inset: -roomAround }]

  if (state == 'ended' || state == 'paymentFailed') {
    return (
      <>
        <View style={place}>
          <PrintedLines {...print} isLarge={false} lines={plainLine} />
        </View>
        {state == 'paymentFailed' && <PlanWarning {...props} />}
      </>
    )
  }

  if (isHalf) {
    const lines = plainLine + evenLines + oddLines

    return (
      <View style={place}>
        <PrintedLines {...print} lines={lines} />
      </View>
    )
  }

  if (isMoving == false) {
    return (
      <View style={place}>
        <PrintedLines {...print} lines={evenLines + oddLines} />
      </View>
    )
  }

  return (
    <>
      <Animated.View style={[place, settleFrom(arrival, '-9deg')]}>
        <PrintedLines {...print} lines={evenLines} />
      </Animated.View>
      <Animated.View style={[place, settleFrom(arrival, '9deg')]}>
        <PrintedLines {...print} lines={oddLines} />
      </Animated.View>
    </>
  )
}

function pickInks(
  { state, pattern, color }: PlanDrawingProps,
  design: Design,
): Inks {
  if (state == 'ended') {
    return { first: design.mutedForeground, second: design.mutedForeground }
  }

  if (state == 'paymentFailed') {
    return { first: design.destructive, second: design.destructive }
  }

  if (color == null) {
    return INKS[pattern]
  }

  return {
    first: color,
    second: mixColors({ from: color, to: '#8f9bb0', share: 0.35 }),
  }
}

function settleFrom(arrival: Animated.Value, firstTurn: string) {
  const rotate = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: [firstTurn, '0deg'],
  })

  return { opacity: arrival, transform: [{ rotate }] }
}

interface PrintedLinesProps {
  lines: string
  inks: Inks
  outerSide: number
  isLarge: boolean
}

function PrintedLines({ lines, inks, outerSide, isLarge }: PrintedLinesProps) {
  // A paint address breaks on the colons that useId puts in.
  const inkId = `ink-${useId().replaceAll(':', '')}`
  let lineWidth = 0.7

  if (isLarge) {
    lineWidth = 0.45
  }

  return (
    <Svg fill="none" height={outerSide} width={outerSide}>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={inkId}
          x1={0}
          x2={outerSide}
          y1={0}
          y2={outerSide}
        >
          <Stop offset={0.12} stopColor={inks.first} />
          <Stop offset={0.88} stopColor={inks.second} />
        </LinearGradient>
      </Defs>
      <Path
        d={lines}
        stroke={`url(#${inkId})`}
        strokeLinejoin="round"
        strokeWidth={lineWidth}
      />
    </Svg>
  )
}

const styles = StyleSheet.create({
  around: {
    position: 'absolute',
  },
})
