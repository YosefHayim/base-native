import { StyleSheet } from 'react-native'
import Svg, { Circle, Ellipse, G, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { useDesign } from '../design/design-provider'
import type { Area, FloorItem, FloorPoint } from './floor-plan-geometry'

interface PlanTablesProps {
  plan: Area
  items: readonly FloorItem[]
  chosenId: string | null
}

interface TableProps {
  item: FloorItem
  chosen: boolean
}

interface TableColors {
  top: string
  chair: string
  line: string
  lineOpacity: number
}

export function PlanTables({ plan, items, chosenId }: PlanTablesProps) {
  return (
    <Svg
      style={looks.layer}
      viewBox={`${plan.left} ${plan.top} ${plan.width} ${plan.height}`}
    >
      {items.map(function drawTable(item) {
        return <Table chosen={item.id == chosenId} item={item} key={item.id} />
      })}
    </Svg>
  )
}

function Table({ item, chosen }: TableProps) {
  const design = useDesign()
  const colors = pickTableColors({ item, chosen }, design)
  const chairRadius = readChairRadius(item)

  return (
    <G stroke={colors.line} strokeOpacity={colors.lineOpacity} strokeWidth={1}>
      {placeChairs(item).map(function drawChair([left, top]) {
        return (
          <Circle
            cx={left}
            cy={top}
            fill={colors.chair}
            key={`${left} ${top}`}
            r={chairRadius}
            vectorEffect="non-scaling-stroke"
          />
        )
      })}

      <TableTop chosen={chosen} item={item} />
    </G>
  )
}

function TableTop({ item, chosen }: TableProps) {
  const design = useDesign()
  const colors = pickTableColors({ item, chosen }, design)
  const [left, top] = item.center

  if (item.shape == 'round') {
    return (
      <Ellipse
        cx={left}
        cy={top}
        fill={colors.top}
        rx={item.width / 2}
        ry={item.height / 2}
        vectorEffect="non-scaling-stroke"
      />
    )
  }

  return (
    <Rect
      fill={colors.top}
      height={item.height}
      rx={Math.min(item.width, item.height) * 0.14}
      vectorEffect="non-scaling-stroke"
      width={item.width}
      x={left - item.width / 2}
      y={top - item.height / 2}
    />
  )
}

export function placeChairs(item: FloorItem): FloorPoint[] {
  const seats = item.seats ?? 0

  if (item.shape == 'round') {
    return placeRoundChairs(item, seats)
  }

  const nearCount = Math.ceil(seats / 2)
  const nearSide = placeChairRow(item, { count: nearCount, side: -1 })
  const farSide = placeChairRow(item, { count: seats - nearCount, side: 1 })

  return [...nearSide, ...farSide]
}

interface ChairRow {
  count: number
  side: number
}

// Chairs stand along the two longer sides.
function placeChairRow(item: FloorItem, { count, side }: ChairRow) {
  const [left, top] = item.center
  const chairs = Array.from({ length: count })
  const isWide = item.width >= item.height

  return [...chairs.keys()].map(function placeChair(position): FloorPoint {
    const share = (position + 0.5) / count - 0.5

    if (isWide) {
      return [left + share * item.width, top + (side * item.height) / 2]
    }

    return [left + (side * item.width) / 2, top + share * item.height]
  })
}

function placeRoundChairs(item: FloorItem, seats: number): FloorPoint[] {
  const [left, top] = item.center
  const chairs = Array.from({ length: seats })

  return [...chairs.keys()].map(function placeChair(position): FloorPoint {
    const angle = ((position + 0.5) / seats) * Math.PI * 2
    const acrossLeft = Math.sin(angle) * (item.width / 2)
    const acrossTop = Math.cos(angle) * (item.height / 2)

    return [roundPlace(left + acrossLeft), roundPlace(top + acrossTop)]
  })
}

const looks = StyleSheet.create({
  layer: {
    width: '100%',
    height: '100%',
  },
})

// The server and the browser write long numbers differently.
function roundPlace(length: number): number {
  return Math.round(length * 1000) / 1000
}

function readChairRadius(item: FloorItem): number {
  return Math.min(item.width, item.height) * 0.22
}

// Somebody sits on the filled chairs, so a busy table also has another shape.
function pickTableColors(
  { item, chosen }: TableProps,
  design: Design,
): TableColors {
  if (chosen) {
    return {
      top: design.primary,
      chair: design.primary,
      line: design.primary,
      lineOpacity: 1,
    }
  }

  switch (item.state) {
    case 'busy':
      return {
        top: design.switchTrack,
        chair: design.foreground,
        line: design.foreground,
        lineOpacity: 0,
      }

    case 'closed':
      return {
        top: design.transparent,
        chair: design.transparent,
        line: design.foreground,
        lineOpacity: 0.25,
      }

    default:
      return {
        top: design.card,
        chair: design.card,
        line: design.foreground,
        lineOpacity: 0.7,
      }
  }
}
