import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import type { PlanDrawingProps } from '../people-look'
import { placeMark } from './mark-places'

const TRIANGLE = 'M12 2.5L22.6 21H1.4Z'
const ROUNDED_LINE = 3
const DRAWING_SIDE = 24

const WARNING_SIDES = { sm: 10, md: 12, lg: 15, xl: 24 }

// The payment failed: the same sign in every look, seen only by the person
// themselves.
export function PlanWarning({
  size,
  avatarSide,
  corner,
  haloWidth,
}: PlanDrawingProps) {
  const design = useDesign()
  const side = WARNING_SIDES[size]
  const pointsPerUnit = side / DRAWING_SIDE
  const outerSide = side + haloWidth * 2 + ROUNDED_LINE * pointsPerUnit
  const viewSide = outerSide / pointsPerUnit
  const viewStart = (DRAWING_SIDE - viewSide) / 2
  const place = placeMark(avatarSide, outerSide)

  return (
    <View style={[styles.placed, { top: place, [corner]: place }]}>
      <Svg
        height={outerSide}
        viewBox={`${viewStart} ${viewStart} ${viewSide} ${viewSide}`}
        width={outerSide}
      >
        <Path
          d={TRIANGLE}
          fill={design.background}
          stroke={design.background}
          strokeLinejoin="round"
          strokeWidth={viewSide - DRAWING_SIDE}
        />
        <Path
          d={TRIANGLE}
          fill={design.destructive}
          stroke={design.destructive}
          strokeLinejoin="round"
          strokeWidth={ROUNDED_LINE}
        />
        <Rect
          fill={design.destructiveForeground}
          height={7.5}
          rx={1.4}
          width={2.8}
          x={10.6}
          y={7.5}
        />
        <Circle cx={12} cy={18} fill={design.destructiveForeground} r={1.7} />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  placed: {
    position: 'absolute',
  },
})
