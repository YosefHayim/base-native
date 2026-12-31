import Svg, { Circle, Path } from 'react-native-svg'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import {
  DRAWING_WIDTH,
  type GaugeBox,
  type GaugeLayout,
  type GaugeVariant,
  type PlacedArea,
  readDialPoint,
  writeArcPath,
  writeNeedlePath,
  writeSectorPath,
} from './dial'

interface GaugeDrawingProps {
  layout: GaugeLayout
  variant: GaugeVariant
  box: GaugeBox
  thickness: number
  areas: readonly PlacedArea[]
  // How far every area is the one with the value, from 0 to 1.
  strengths: readonly number[]
  share: number
  // Where the mark stands, or null without one.
  markShare: number | null
}

interface AreaRingProps
  extends Pick<
    GaugeDrawingProps,
    'layout' | 'box' | 'thickness' | 'areas' | 'strengths'
  > {
  // The area of the value is this much thicker.
  growth: number
}

const AREA_GAP = 2.5
// How much thicker the area with the value is, away from the center.
export const AREA_GROWTH = 6
const RAIL_THICKNESS = 4
const RAIL_DISTANCE = 6
const QUIET_COLOR = 0.4
const HUB_RADIUS = 6.5
const HUB_HOLE = 2.6
const MARK_LENGTH = 7

// The rail with the areas around a filled ring, with the air between both.
export const RAIL_ROOM = RAIL_THICKNESS + RAIL_DISTANCE

// Without colors from the app every area is a darker step of the accent.
const AREA_STEPS = [0.22, 0.42, 0.66, 1]

export function readAreaColor(area: PlacedArea | null, design: Design) {
  return area?.color ?? design.primaryInk
}

export function readAreaStep(area: PlacedArea, areaIndex: number): number {
  if (area.color != null) {
    return 1
  }

  return AREA_STEPS[Math.min(areaIndex, AREA_STEPS.length - 1)] ?? 1
}

export function GaugeDrawing({
  layout,
  variant,
  box,
  thickness,
  areas,
  strengths,
  share,
  markShare,
}: GaugeDrawingProps) {
  const design = useDesign()
  const { center, radius, height } = box
  const wholeRing = { center, radius, layout, startShare: 0, endShare: 1 }
  const activeArea = areas[findStrongest(strengths)] ?? null

  return (
    <Svg height="100%" viewBox={`0 0 ${DRAWING_WIDTH} ${height}`} width="100%">
      {variant == 'needle' && areas.length == 0 && (
        <Path
          d={writeSectorPath({ ...wholeRing, thickness, gap: 0 })}
          fill={design.border}
        />
      )}

      {variant == 'needle' && (
        <AreaRing
          areas={areas}
          box={box}
          growth={AREA_GROWTH}
          layout={layout}
          strengths={strengths}
          thickness={thickness}
        />
      )}

      {variant == 'needle' && (
        <>
          <Path
            d={writeNeedlePath({
              center,
              layout,
              length: radius - thickness / 2 - 5,
              share,
            })}
            fill={design.foreground}
          />
          <Circle
            cx={center.x}
            cy={center.y}
            fill={design.foreground}
            r={HUB_RADIUS}
          />
          <Circle
            cx={center.x}
            cy={center.y}
            fill={design.background}
            r={HUB_HOLE}
          />
        </>
      )}

      {variant == 'fill' && (
        <>
          <Path
            d={writeArcPath(wholeRing)}
            fill="none"
            stroke={design.secondary}
            strokeLinecap="round"
            strokeWidth={thickness}
          />
          {share > 0 && (
            <Path
              d={writeArcPath({ ...wholeRing, endShare: share })}
              fill="none"
              stroke={readAreaColor(activeArea, design)}
              strokeLinecap="round"
              strokeWidth={thickness}
            />
          )}
          <AreaRing
            areas={areas}
            box={{
              ...box,
              radius:
                radius + thickness / 2 + RAIL_DISTANCE + RAIL_THICKNESS / 2,
            }}
            growth={0}
            layout={layout}
            strengths={strengths}
            thickness={RAIL_THICKNESS}
          />
        </>
      )}

      {markShare != null && (
        <GaugeMarkLine
          box={box}
          layout={layout}
          share={markShare}
          thickness={thickness}
        />
      )}
    </Svg>
  )
}

function AreaRing({
  areas,
  strengths,
  layout,
  box,
  thickness,
  growth,
}: AreaRingProps) {
  const design = useDesign()

  return areas.map(function showArea(area, areaIndex) {
    const strength = strengths[areaIndex] ?? 0
    const step = readAreaStep(area, areaIndex)
    let opacity = step

    if (area.color != null) {
      opacity = QUIET_COLOR + (1 - QUIET_COLOR) * strength
    }

    return (
      <Path
        d={writeSectorPath({
          center: box.center,
          radius: box.radius + (growth * strength) / 2,
          layout,
          startShare: area.startShare,
          endShare: area.endShare,
          thickness: thickness + growth * strength,
          gap: AREA_GAP,
        })}
        fill={readAreaColor(area, design)}
        fillOpacity={opacity}
        key={area.name}
      />
    )
  })
}

type GaugeMarkLineProps = Pick<
  GaugeDrawingProps,
  'box' | 'layout' | 'thickness'
> & { share: number }

// Lies across the ring, so it is seen on the filled and on the empty part.
function GaugeMarkLine({ box, layout, thickness, share }: GaugeMarkLineProps) {
  const design = useDesign()
  const { center, radius } = box
  const inner = readDialPoint({
    center,
    radius: radius - thickness / 2 - MARK_LENGTH,
    layout,
    share,
  })
  const outer = readDialPoint({
    center,
    radius: radius + thickness / 2 + 1,
    layout,
    share,
  })
  const line = `M ${inner.x} ${inner.y} L ${outer.x} ${outer.y}`

  return (
    <>
      <Path
        d={line}
        fill="none"
        stroke={design.background}
        strokeLinecap="round"
        strokeWidth={6}
      />
      <Path
        d={line}
        fill="none"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeWidth={2}
      />
    </>
  )
}

function findStrongest(strengths: readonly number[]): number {
  let strongest = -1
  let highestStrength = 0

  for (const [areaIndex, strength] of strengths.entries()) {
    if (strength > highestStrength) {
      highestStrength = strength
      strongest = areaIndex
    }
  }

  return strongest
}
