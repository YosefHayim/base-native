import { memo, useId, useMemo } from 'react'
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg'

import { useDesign } from '../design/design-provider'
import {
  ARC_HEIGHT,
  type BallPoint,
  findArcPoint,
  type GlobeArc,
  type GlobeTurn,
  isHidden,
  listArcPoints,
  listLandDots,
  placeOnBall,
  turnBall,
} from './dot-globe-sphere'
import type { MapPlace } from './places-map-groups'

interface DotGlobePictureProps {
  turn: GlobeTurn
  places: readonly MapPlace[]
  arcs: readonly GlobeArc[]
  chosenId: string | null
  // How far the travelers on the arcs are, from 0 to 1. Null leaves them out.
  travelShare: number | null
}

interface ShownArc {
  from: MapPlace
  to: MapPlace
  points: readonly BallPoint[]
}

// The drawing is a square of this side, with room for the highest arc around the
// ball.
const SIDE = 200
const MIDDLE = SIDE / 2
export const BALL_SHARE = 0.98 / (1 + ARC_HEIGHT)
const RADIUS = MIDDLE * BALL_SHARE

// Toward the edge the ball turns away from you, and its dots get fainter.
const DEPTHS = [
  { from: 0.62, to: 1.01, opacity: 1 },
  { from: 0.3, to: 0.62, opacity: 0.72 },
  { from: 0.02, to: 0.3, opacity: 0.4 },
]

export function DotGlobePicture({
  turn,
  places,
  arcs,
  chosenId,
  travelShare,
}: DotGlobePictureProps) {
  const design = useDesign()

  const shownArcs = useMemo(
    function placeArcs() {
      return findShownArcs(places, arcs)
    },
    [places, arcs],
  )

  const land = listLandDots().map(function turnDot(dot) {
    return turnBall(dot, turn)
  })
  const placesInFront = places
    .map(function turnPlace(place) {
      return { id: place.id, point: turnBall(placeOnBall(place), turn) }
    })
    .filter(function isInFront({ point }) {
      return point.near > 0
    })
  const placePoints = placesInFront.map(function readPoint({ point }) {
    return point
  })
  const chosenPlace = placesInFront.find(function isChosen({ id }) {
    return id == chosenId
  })
  const arcLines = shownArcs.map(function writeArc({ points }) {
    return writeLine(points, turn)
  })

  let travelers: BallPoint[] = []

  if (travelShare != null) {
    travelers = shownArcs
      .map(function findTraveler({ from, to }) {
        return turnBall(findArcPoint(from, to, travelShare), turn)
      })
      .filter(function isSeen(point) {
        return isHidden(point) == false
      })
  }

  return (
    <Svg height="100%" viewBox={`0 0 ${SIDE} ${SIDE}`} width="100%">
      <Ball />

      {DEPTHS.map(function showDepth({ from, to, opacity }) {
        const dots = land.filter(function isInDepth({ near }) {
          return near >= from && near < to
        })

        return (
          <Path
            d={writeDots(dots)}
            key={from}
            stroke={design.mutedForeground}
            strokeLinecap="round"
            strokeOpacity={opacity}
            strokeWidth={1.5}
          />
        )
      })}

      <Path
        d={arcLines.join('')}
        fill="none"
        stroke={design.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={0.55}
        strokeWidth={0.9}
      />
      <Path
        d={writeDots(placePoints)}
        stroke={design.background}
        strokeLinecap="round"
        strokeWidth={7}
      />
      <Path
        d={writeDots(placePoints)}
        stroke={design.primary}
        strokeLinecap="round"
        strokeWidth={4.6}
      />
      <Path
        d={writeDots(travelers)}
        stroke={design.primary}
        strokeLinecap="round"
        strokeWidth={2.8}
      />

      {chosenPlace != null && (
        <Circle
          cx={placeAcross(chosenPlace.point)}
          cy={placeDown(chosenPlace.point)}
          fill="none"
          r={5.4}
          stroke={design.primary}
          strokeWidth={1.2}
        />
      )}
    </Svg>
  )
}

// A plain plate that is lit from above. It stands still while the land turns.
const Ball = memo(function Ball() {
  const design = useDesign()
  const lightId = useId()

  return (
    <>
      <Defs>
        <RadialGradient cx="38%" cy="28%" id={lightId} r="78%">
          <Stop offset="0" stopColor={design.background} />
          <Stop offset="1" stopColor={design.secondary} />
        </RadialGradient>
      </Defs>
      <Circle
        cx={MIDDLE}
        cy={MIDDLE}
        fill={`url(#${lightId})`}
        r={RADIUS}
        stroke={design.border}
        strokeWidth={0.6}
      />
    </>
  )
})

// An arc to a place that isn't on the globe is left out.
function findShownArcs(
  places: readonly MapPlace[],
  arcs: readonly GlobeArc[],
): ShownArc[] {
  const placesById = new Map(
    places.map(function nameById(place) {
      return [place.id, place] as const
    }),
  )
  const shownArcs: ShownArc[] = []

  for (const arc of arcs) {
    const from = placesById.get(arc.from)
    const to = placesById.get(arc.to)

    if (from != null && to != null) {
      shownArcs.push({ from, to, points: listArcPoints(from, to) })
    }
  }

  return shownArcs
}

// The line is broken where the globe hides it.
function writeLine(points: readonly BallPoint[], turn: GlobeTurn): string {
  let line = ''
  let command = 'M'

  for (const point of points) {
    const turned = turnBall(point, turn)

    if (isHidden(turned)) {
      command = 'M'
    } else {
      line += `${command}${writeSpot(turned)}`
      command = 'L'
    }
  }

  return line
}

// Lines without a length and with round ends are dots.
function writeDots(points: readonly BallPoint[]): string {
  let dots = ''

  for (const point of points) {
    dots += `M${writeSpot(point)}h0.01`
  }

  return dots
}

function writeSpot(point: BallPoint): string {
  return `${placeAcross(point).toFixed(1)} ${placeDown(point).toFixed(1)}`
}

function placeAcross({ right }: BallPoint): number {
  return MIDDLE + right * RADIUS
}

function placeDown({ down }: BallPoint): number {
  return MIDDLE + down * RADIUS
}
