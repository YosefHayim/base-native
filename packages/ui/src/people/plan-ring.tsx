import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import type { Design } from '../design/design/design'
import { useDesign } from '../design/design-provider'
import { planColors } from './avatar/plan-colors'
import type { PlanDrawingProps, PlanLook } from './avatar/plan-look'
import { drawRim } from './avatar/plan-rim'
import { PlanMark } from './plan-mark/plan-mark'

// A line around the picture, with the small plate on it, so two plans never
// differ only by the color of their ring.
export const ringPlans: PlanLook = {
  name: 'ring',
  Above: PlanRing,
}

function PlanRing(props: PlanDrawingProps) {
  const design = useDesign()
  const { state, avatarSide, haloWidth } = props
  // Outside the picture, so the picture keeps its size.
  const outerSide = avatarSide + haloWidth * 2
  const middle = outerSide / 2
  const radius = middle - haloWidth / 2
  const { ringColor, strength } = pickRingColor(props, design)

  return (
    <>
      <View style={[styles.around, { inset: -haloWidth }]}>
        <Svg fill="none" height={outerSide} width={outerSide}>
          <Path
            d={drawRim({ middle, radius, isHalf: false })}
            stroke={ringColor}
            strokeOpacity={strength}
            strokeWidth={haloWidth}
          />
          {state == 'trial' && (
            <Path
              d={drawRim({ middle, radius, isHalf: true })}
              stroke={ringColor}
              strokeLinecap="round"
              strokeWidth={haloWidth}
            />
          )}
        </Svg>
      </View>
      <PlanMark {...props} />
    </>
  )
}

function pickRingColor(
  { state, pattern, color }: PlanDrawingProps,
  design: Design,
) {
  const planColor = color ?? planColors[pattern]

  switch (state) {
    case 'active':
    case 'team':
      return { ringColor: planColor, strength: 1 }

    case 'trial':
      return { ringColor: planColor, strength: 0.35 }

    case 'paymentFailed':
      return { ringColor: design.destructive, strength: 1 }

    case 'ended':
      return { ringColor: design.mutedForeground, strength: 0.35 }
  }
}

const styles = StyleSheet.create({
  around: {
    position: 'absolute',
  },
})
