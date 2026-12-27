import { useEffect, useId, useState } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  LinearGradient,
  Mask,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

import {
  type Area,
  describeLightFan,
  type FloorDoor,
  type FloorOpening,
  type FloorPoint,
  type FloorRoom,
  isPointInside,
  type LightFan,
  listLampSpots,
  measureLength,
  move,
  type PlacedRoom,
  placeDoorEnd,
  readAcross,
  readMiddle,
} from './floor-plan-geometry'
import { canUseNativeDriver } from './native-driver'
import { useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface PlanProps {
  plan: Area
  rooms: readonly FloorRoom[]
}

interface RoomLightProps extends PlanProps {
  placed: PlacedRoom
  openings: readonly FloorOpening[]
  level: number
}

interface PlanWallsProps extends PlanProps {
  doors: readonly FloorDoor[]
  windows: readonly FloorOpening[]
  lamps: readonly FloorPoint[]
}

interface WindowLinesProps extends PlanProps {
  opening: FloorOpening
}

export function PlanGround({ plan, rooms }: PlanProps) {
  const theme = useTheme()
  const drawingId = useId().replaceAll(':', '')
  const closedRooms = rooms.filter(function isClosed(room) {
    return room.state == 'closed'
  })
  const busyRooms = rooms.filter(function isBusy(room) {
    return room.state == 'busy'
  })

  return (
    <Svg style={looks.layer} viewBox={writeViewBox(plan)}>
      <Path d={rooms.map(writeOutline).join('')} fill={theme.secondary} />
      <Path
        d={busyRooms.map(writeOutline).join('')}
        fill={theme.foreground}
        fillOpacity={0.14}
      />

      {closedRooms.map(function drawClosedFloor(room, position) {
        const clipId = `floor-closed-${drawingId}-${position}`

        return (
          <G key={room.id}>
            <Defs>
              <ClipPath id={clipId}>
                <Path d={writeOutline(room)} />
              </ClipPath>
            </Defs>
            <Path
              clipPath={`url(#${clipId})`}
              d={writeHatch(plan)}
              stroke={theme.foreground}
              strokeOpacity={0.13}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          </G>
        )
      })}
    </Svg>
  )
}

export function RoomLight({
  plan,
  rooms,
  placed,
  openings,
  level,
}: RoomLightProps) {
  const drawingId = useId().replaceAll(':', '')
  const isMotionReduced = useReducedMotion()
  const strength = readStrength(level)
  const [glow] = useState(function createGlow() {
    return new Animated.Value(strength)
  })

  useEffect(
    function fadeLight() {
      const fading = Animated.timing(glow, {
        toValue: strength,
        duration: pickMotionMilliseconds(isMotionReduced, FADE_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start()

      return function stopFading() {
        fading.stop()
      }
    },
    [glow, isMotionReduced, strength],
  )

  const { room, nameArea, lamp } = placed
  const glowId = `floor-glow-${drawingId}`
  const glowRadius = Math.max(nameArea.width, nameArea.height) * 0.95
  const fans: LightFan[] = []

  for (const opening of openings) {
    for (const lampSpot of listLampSpots(lamp, opening)) {
      const fan = describeLightFan({
        opening,
        room,
        rooms,
        lamp: lampSpot,
        reach: measureReach(plan, opening),
        outsideReach: readLongerSide(plan) * OUTSIDE_REACH_SHARE,
      })

      if (fan != null) {
        fans.push(fan)
      }
    }
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { opacity: glow }]}
    >
      <Svg style={looks.layer} viewBox={writeViewBox(plan)}>
        <Defs>
          <RadialGradient
            cx={lamp[0]}
            cy={lamp[1]}
            gradientUnits="userSpaceOnUse"
            id={glowId}
            r={glowRadius}
          >
            <Stop offset={0} stopColor={LAMP_LIGHT} stopOpacity={0.95} />
            <Stop offset={0.14} stopColor={LAMP_LIGHT} stopOpacity={0.5} />
            <Stop offset={0.5} stopColor={LAMP_LIGHT} stopOpacity={0.42} />
            <Stop offset={1} stopColor={LAMP_LIGHT} stopOpacity={0.16} />
          </RadialGradient>
        </Defs>

        <Path d={writeOutline(room)} fill={`url(#${glowId})`} />

        {fans.map(function drawFan(fan, position) {
          return (
            <FanOfLight
              fan={fan}
              id={`floor-fan-${drawingId}-${position}`}
              key={writeLine(fan.points)}
            />
          )
        })}

        <Circle
          cx={lamp[0]}
          cy={lamp[1]}
          fill={LAMP_CORE}
          r={readLongerSide(plan) * LAMP_SHARE}
        />
      </Svg>
    </Animated.View>
  )
}

interface FanOfLightProps {
  fan: LightFan
  id: string
}

function FanOfLight({ fan, id }: FanOfLightProps) {
  const clipId = `${id}-room`

  return (
    <G>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={id}
          x1={fan.start[0]}
          x2={fan.end[0]}
          y1={fan.start[1]}
          y2={fan.end[1]}
        >
          <Stop offset={0} stopColor={LAMP_LIGHT} stopOpacity={0.19} />
          <Stop offset={0.45} stopColor={LAMP_LIGHT} stopOpacity={0.07} />
          <Stop offset={1} stopColor={LAMP_LIGHT} stopOpacity={0} />
        </LinearGradient>

        <ClipPath id={clipId}>
          <Path d={writeOutline({ points: pickLitGround(fan) })} />
        </ClipPath>
      </Defs>

      <Path
        clipPath={`url(#${clipId})`}
        d={writeOutline(fan)}
        fill={`url(#${id})`}
      />
    </G>
  )
}

export function PlanWalls({
  plan,
  rooms,
  doors,
  windows,
  lamps,
}: PlanWallsProps) {
  const theme = useTheme()
  const drawingId = useId().replaceAll(':', '')
  const openWallId = `floor-walls-${drawingId}`
  const outsideId = `floor-outside-${drawingId}`

  const longerSide = readLongerSide(plan)
  const innerWall = longerSide * INNER_WALL_SHARE
  const outerWall = longerSide * OUTER_WALL_SHARE
  const lampRadius = longerSide * LAMP_SHARE

  const outlines = rooms.map(writeOutline).join('')
  const openings = [...doors, ...windows].map(writeOpening).join('')
  const drawnDoors = doors.filter(function hasLeaf(door) {
    return door.swing != 'none'
  })

  return (
    <Svg style={looks.layer} viewBox={writeViewBox(plan)}>
      <Defs>
        <Mask
          height={plan.height}
          id={openWallId}
          maskUnits="userSpaceOnUse"
          width={plan.width}
          x={plan.left}
          y={plan.top}
        >
          <PlanRect fill={MASK_SHOWS} plan={plan} />
          <Path d={openings} stroke={MASK_HIDES} strokeWidth={outerWall * 2} />
        </Mask>

        <Mask
          height={plan.height}
          id={outsideId}
          maskUnits="userSpaceOnUse"
          width={plan.width}
          x={plan.left}
          y={plan.top}
        >
          <PlanRect fill={MASK_SHOWS} plan={plan} />
          <Path d={outlines} fill={MASK_HIDES} />
          <Path d={openings} stroke={MASK_HIDES} strokeWidth={outerWall * 2} />
        </Mask>
      </Defs>

      <G opacity={0.88}>
        <Path
          d={outlines}
          fill="none"
          mask={`url(#${outsideId})`}
          stroke={theme.foreground}
          strokeWidth={outerWall * 2}
        />
        <Path
          d={outlines}
          fill="none"
          mask={`url(#${openWallId})`}
          stroke={theme.foreground}
          strokeWidth={innerWall}
        />
      </G>

      <Path
        d={drawnDoors.map(writeDoorLeaf).join('')}
        fill="none"
        stroke={theme.foreground}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
      <Path
        d={drawnDoors.map(writeDoorSwing).join('')}
        fill="none"
        stroke={theme.foreground}
        strokeOpacity={0.45}
        strokeWidth={0.75}
        vectorEffect="non-scaling-stroke"
      />

      {windows.map(function drawWindow(opening) {
        const windowKey = writeOpening(opening)

        return (
          <WindowLines
            key={windowKey}
            opening={opening}
            plan={plan}
            rooms={rooms}
          />
        )
      })}

      {lamps.map(function drawLamp([left, top]) {
        return (
          <Circle
            cx={left}
            cy={top}
            fill="none"
            key={`${left} ${top}`}
            r={lampRadius}
            stroke={theme.foreground}
            strokeOpacity={0.5}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        )
      })}
    </Svg>
  )
}

// Two thin lines, one on each face of the wall.
function WindowLines({ plan, rooms, opening }: WindowLinesProps) {
  const theme = useTheme()
  const longerSide = readLongerSide(plan)
  const innerFace = (longerSide * INNER_WALL_SHARE) / 2
  const outerFace = longerSide * OUTER_WALL_SHARE
  const across = readAcross(opening)
  const middle = readMiddle(opening)

  const isRoomAhead = isInsideAnyRoom(rooms, move(middle, across, 0.01))
  const isRoomBehind = isInsideAnyRoom(rooms, move(middle, across, -0.01))

  let distances = [-innerFace, innerFace]

  if (isRoomAhead == false) {
    distances = [-innerFace, outerFace]
  }

  if (isRoomBehind == false) {
    distances = [-outerFace, innerFace]
  }

  return distances.map(function drawFace(distance) {
    const from = move(opening.from, across, distance)
    const to = move(opening.to, across, distance)

    return (
      <Line
        key={distance}
        stroke={theme.foreground}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        x1={from[0]}
        x2={to[0]}
        y1={from[1]}
        y2={to[1]}
      />
    )
  })
}

interface PlanRectProps {
  plan: Area
  fill: string
}

function PlanRect({ plan, fill }: PlanRectProps) {
  return (
    <Rect
      fill={fill}
      height={plan.height}
      width={plan.width}
      x={plan.left}
      y={plan.top}
    />
  )
}

// The light of a lamp has its own color, also under another brand color.
const LAMP_LIGHT = '#ffb347'
const LAMP_CORE = '#fff3d6'
const MASK_SHOWS = '#ffffff'
const MASK_HIDES = '#000000'
const FADE_MILLISECONDS = 420
const INNER_WALL_SHARE = 0.0115
const OUTER_WALL_SHARE = 0.014
const OUTSIDE_REACH_SHARE = 0.053
const LAMP_SHARE = 0.013
const HATCH_LINES = 34

const looks = StyleSheet.create({
  layer: {
    width: '100%',
    height: '100%',
  },
})

function isInsideAnyRoom(
  rooms: readonly FloorRoom[],
  point: FloorPoint,
): boolean {
  return rooms.some(function holdsPoint(room) {
    return isPointInside(room.points, point)
  })
}

// Outside there is no wall that stops the light.
function pickLitGround(fan: LightFan): readonly FloorPoint[] {
  if (fan.intoRoom == null) {
    return fan.points
  }

  return fan.intoRoom.points
}

// A lamp turned down to a tenth still has to be seen.
function readStrength(level: number): number {
  if (level == 0) {
    return 0
  }

  return 0.2 + level * 0.8
}

function measureReach(plan: Area, opening: FloorOpening): number {
  const longestReach = readLongerSide(plan) * 0.17

  return Math.min(measureLength(opening) * 1.5, longestReach)
}

function readLongerSide(plan: Area): number {
  return Math.max(plan.width, plan.height)
}

function writeViewBox(plan: Area): string {
  return `${plan.left} ${plan.top} ${plan.width} ${plan.height}`
}

function writeLine(points: readonly FloorPoint[]): string {
  const corners = points.map(function writeCorner([left, top]) {
    return `${roundForPath(left)} ${roundForPath(top)}`
  })

  return `M${corners.join('L')}`
}

function writeOutline({ points }: Pick<FloorRoom, 'points'>): string {
  if (points.length == 0) {
    return ''
  }

  return `${writeLine(points)}Z`
}

function writeOpening({ from, to }: FloorOpening): string {
  return writeLine([from, to])
}

function writeDoorLeaf(door: FloorDoor): string {
  return writeLine([door.from, placeDoorEnd(door)])
}

function writeDoorSwing(door: FloorDoor): string {
  const [endLeft, endTop] = placeDoorEnd(door)
  const radius = roundForPath(measureLength(door))
  let direction = 0

  if (door.swing == 'left') {
    direction = 1
  }

  const end = writeLine([[endLeft, endTop]])
  const [closedLeft, closedTop] = door.to

  return `${end}A${radius} ${radius} 0 0 ${direction} ${closedLeft} ${closedTop}`
}

function writeHatch(plan: Area): string {
  const span = plan.width + plan.height
  const lines: string[] = []

  for (const position of Array.from({ length: HATCH_LINES }).keys()) {
    const left = plan.left + (span * position) / HATCH_LINES

    lines.push(
      writeLine([
        [left, plan.top],
        [left - plan.height, plan.top + plan.height],
      ]),
    )
  }

  return lines.join('')
}

// The server and the browser write long numbers differently.
function roundForPath(length: number): number {
  return Math.round(length * 1000) / 1000
}
