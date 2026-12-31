import { StyleSheet, View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import { mixColors } from '../../design/mix-colors'
import { placeMark } from '../avatar/mark-places'
import { pickReadableInk, planColors } from '../avatar/plan-colors'
import type { PlanDrawingProps, PlanLook } from '../avatar/plan-look'
import { PlanWarning } from '../avatar/plan-warning'
import { planSeals } from './seals'

const DRAWING_SIDE = 24
const HOLLOW_LINE = 2.6
const ENGRAVED_LINE = 1.9

const MARK_SIDES = { sm: 10, md: 12, lg: 15, xl: 24 }

// A small plate in the corner. The usual look, because it covers the least.
export const markPlans: PlanLook = {
  name: 'mark',
  Above: PlanMark,
}

export function PlanMark(props: PlanDrawingProps) {
  const design = useDesign()
  const { state, pattern, size, avatarSide, corner, haloWidth } = props

  if (state == 'paymentFailed') {
    return <PlanWarning {...props} />
  }

  const side = MARK_SIDES[size]
  const outerSide = side + haloWidth * 2
  const viewSide = (outerSide / side) * DRAWING_SIDE
  const viewStart = (DRAWING_SIDE - viewSide) / 2
  const place = placeMark(avatarSide, outerSide)

  return (
    <View style={[styles.placed, { top: place, [corner]: place }]}>
      <Svg
        fill="none"
        height={outerSide}
        viewBox={`${viewStart} ${viewStart} ${viewSide} ${viewSide}`}
        width={outerSide}
      >
        <Path
          d={planSeals[pattern].outline}
          fill={design.background}
          stroke={design.background}
          strokeLinejoin="round"
          strokeWidth={viewSide - DRAWING_SIDE}
        />
        <SealInside {...props} />
      </Svg>
    </View>
  )
}

// Full for a plan that runs, half full for a trial and an empty line when it
// is over.
function SealInside({ state, pattern, color }: PlanDrawingProps) {
  const design = useDesign()
  const planColor = color ?? planColors[pattern]
  const { outline, lowerHalf, engraving } = planSeals[pattern]

  if (state == 'ended') {
    return (
      <Path
        d={outline}
        stroke={design.mutedForeground}
        strokeLinejoin="round"
        strokeWidth={HOLLOW_LINE}
      />
    )
  }

  if (state == 'trial') {
    return (
      <G stroke={planColor} strokeLinejoin="round" strokeWidth={HOLLOW_LINE}>
        <Path d={outline} />
        <Path d={lowerHalf} fill={planColor} />
      </G>
    )
  }

  const edgeColor = mixColors({ from: planColor, to: '#000000', share: 0.28 })

  return (
    <G strokeLinejoin="round">
      <Path d={outline} fill={planColor} stroke={edgeColor} strokeWidth={1} />
      <Path
        d={engraving}
        stroke={pickReadableInk(planColor)}
        strokeLinecap="round"
        strokeWidth={ENGRAVED_LINE}
      />
    </G>
  )
}

const styles = StyleSheet.create({
  placed: {
    position: 'absolute',
  },
})
