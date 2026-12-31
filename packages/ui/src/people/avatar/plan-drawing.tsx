import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import type { PlanState } from './plan'
import { type PlanShape, planDrawings } from './plan-shapes'

// The square that the shapes are drawn on.
const SHAPE_SIDE = 24
const ROUNDED_CORNER = 1.4
const HOLLOW_LINE = 3

const WARNING_OUTLINE = 'M12 2.5L22.6 21H1.4Z'

const FACET_COLORS = { bright: '#ffffff', shade: '#000000' }

interface PlanMarkProps {
  shape: PlanShape
  state: PlanState
  color: string
  side: number
  // The gap between the mark and the picture it lies on. It keeps the mark
  // apart from a photo of the same color.
  haloWidth: number
}

// With its halo, and the half of a line that lies outside the shape.
export function measurePlanMark(side: number, haloWidth: number) {
  const lineOutside = (side / SHAPE_SIDE) * (HOLLOW_LINE / 2)

  return side + (haloWidth + lineOutside) * 2
}

export function PlanMark({
  shape,
  state,
  color,
  side,
  haloWidth,
}: PlanMarkProps) {
  const design = useDesign()
  const outerSide = measurePlanMark(side, haloWidth)
  const shapeUnitsPerPoint = SHAPE_SIDE / side
  const viewSide = outerSide * shapeUnitsPerPoint
  const viewStart = (SHAPE_SIDE - viewSide) / 2
  let outline = planDrawings[shape].outline

  if (state == 'paymentFailed') {
    outline = WARNING_OUTLINE
  }

  return (
    <Svg
      fill="none"
      height={outerSide}
      viewBox={`${viewStart} ${viewStart} ${viewSide} ${viewSide}`}
      width={outerSide}
    >
      <Path
        d={outline}
        fill={design.background}
        stroke={design.background}
        strokeLinejoin="round"
        strokeWidth={viewSide - SHAPE_SIDE}
      />
      <PlanShapeInside color={color} shape={shape} state={state} />
    </Svg>
  )
}

interface PlanShapeInsideProps {
  shape: PlanShape
  state: PlanState
  color: string
}

// Full for a plan that runs, half full for a trial, a warning sign when the
// payment failed, and an empty line when it is over.
function PlanShapeInside({ shape, state, color }: PlanShapeInsideProps) {
  const design = useDesign()
  const { outline, lowerHalf, facets } = planDrawings[shape]

  switch (state) {
    case 'active':
    case 'team':
      return (
        <G>
          <Path
            d={outline}
            fill={color}
            stroke={color}
            strokeLinejoin="round"
            strokeWidth={ROUNDED_CORNER}
          />
          {facets.map(function drawFacet({ path, light, strength }) {
            return (
              <Path
                d={path}
                fill={FACET_COLORS[light]}
                fillOpacity={strength}
                key={path}
              />
            )
          })}
        </G>
      )

    case 'trial':
      return (
        <G stroke={color} strokeLinejoin="round" strokeWidth={HOLLOW_LINE}>
          <Path d={outline} />
          <Path d={lowerHalf} fill={color} />
        </G>
      )

    case 'paymentFailed':
      return (
        <G>
          <Path
            d={WARNING_OUTLINE}
            fill={design.destructive}
            stroke={design.destructive}
            strokeLinejoin="round"
            strokeWidth={HOLLOW_LINE}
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
        </G>
      )

    case 'ended':
      return (
        <Path
          d={outline}
          stroke={design.mutedForeground}
          strokeLinejoin="round"
          strokeWidth={HOLLOW_LINE}
        />
      )
  }
}

interface PlanRingProps {
  state: PlanState
  color: string
  avatarSide: number
  lineWidth: number
}

// Lies outside the picture, so the picture keeps its size.
export function PlanRing({
  state,
  color,
  avatarSide,
  lineWidth,
}: PlanRingProps) {
  const outerSide = avatarSide + lineWidth * 2
  const middle = outerSide / 2
  const radius = middle - lineWidth / 2
  const lowerHalf = `M${middle - radius} ${middle}A${radius} ${radius} 0 0 0 ${middle + radius} ${middle}`

  if (state == 'trial' || state == 'ended') {
    return (
      <Svg fill="none" height={outerSide} width={outerSide}>
        <Circle
          cx={middle}
          cy={middle}
          r={radius}
          stroke={color}
          strokeOpacity={0.35}
          strokeWidth={lineWidth}
        />
        {state == 'trial' && (
          <Path
            d={lowerHalf}
            stroke={color}
            strokeLinecap="round"
            strokeWidth={lineWidth}
          />
        )}
      </Svg>
    )
  }

  return (
    <Svg fill="none" height={outerSide} width={outerSide}>
      <Circle
        cx={middle}
        cy={middle}
        r={radius}
        stroke={color}
        strokeWidth={lineWidth}
      />
    </Svg>
  )
}
