import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Path, Text as SvgText } from 'react-native-svg'
import { design } from 'touchmade/design'
import type { LocationPickerMap } from 'touchmade/location-picker'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useTimeScale } from 'touchmade/use-reduced-motion'

import { PLACE_BLUE, PlaceDot } from '@/place/place-dot'
import type { RememberedPlace } from '@/place/remembered-place'

import {
  METERS_PER_POINT,
  MY_PLACE,
  PARK,
  RIVER_HALF_WIDTH,
  readPoint,
  readRiverMiddle,
  readSpot,
  streetsAcross,
  streetsDown,
  TOWN_REACH,
  TOWN_TURN,
  type TownSpot,
} from './location-picker-streets'

interface Finger extends TownSpot {
  time: number
}

interface TownDrag {
  finger: Finger
  latest: Finger
  speed: TownSpot
  spot: TownSpot
  hasMoved: boolean
}

const PARK_GREEN = '#6fa978'
const WATER_BLUE = '#6f9fce'
const FARTHEST = 420
const FIRST_MOVE = 3
const GLIDE_MILLISECONDS = 420
// How far a thrown map goes on, in milliseconds of its last speed.
const THROW_MILLISECONDS = 160
const NAME_PLACES: readonly TownSpot[] = [
  { x: -372, y: -388 },
  { x: -30, y: -50 },
  { x: 400, y: 460 },
]
const QUAY_NORTH = 130
const QUAY_SOUTH = 300

interface TownMapProps extends LocationPickerMap {
  // Somebody who is really there, with how exactly that is known.
  myPlace?: RememberedPlace
}

// A drawn town in place of the map of an app.
export function TownMap({
  point,
  onMoveStart,
  onMoveEnd,
  myPlace,
}: TownMapProps) {
  const timeScale = useTimeScale()
  const spot = useRef(readSpot(point))
  const drag = useRef<TownDrag | null>(null)
  const [shift] = useState(function createShift() {
    const { x, y } = readSpot(point)

    return new Animated.ValueXY({ x: -x, y: -y })
  })

  function glideTo(nextSpot: TownSpot) {
    spot.current = nextSpot

    const glide = Animated.timing(shift, {
      toValue: { x: -nextSpot.x, y: -nextSpot.y },
      duration: GLIDE_MILLISECONDS * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: canUseNativeDriver(),
    })

    glide.start(function tellArrival({ finished }) {
      if (finished) {
        onMoveEnd(readPoint(nextSpot))
      }
    })
  }

  const followPicker = useEffectEvent(function followPicker() {
    const nextSpot = keepInTown(readSpot(point))
    const distance = measureDistance(spot.current, nextSpot)

    if (distance > 0.5) {
      onMoveStart()
      glideTo(nextSpot)
    }
  })

  const { latitude, longitude } = point

  // biome-ignore lint/correctness/useExhaustiveDependencies: the numbers say when
  useEffect(
    function goWhereThePickerSays() {
      followPicker()
    },
    [latitude, longitude],
  )

  function takeMap(event: GestureResponderEvent) {
    const finger = readFinger(event)

    shift.stopAnimation()
    drag.current = {
      finger,
      latest: finger,
      speed: { x: 0, y: 0 },
      spot: spot.current,
      hasMoved: false,
    }

    // On Android this stops the page from scrolling under the finger.
    return true
  }

  function moveMap(event: GestureResponderEvent) {
    const held = drag.current

    if (held == null) {
      return
    }

    const finger = readFinger(event)
    const milliseconds = Math.max(finger.time - held.latest.time, 1)

    if (held.hasMoved == false) {
      if (measureDistance(held.finger, finger) < FIRST_MOVE) {
        return
      }

      held.hasMoved = true
      onMoveStart()
    }

    held.speed = {
      x: (finger.x - held.latest.x) / milliseconds,
      y: (finger.y - held.latest.y) / milliseconds,
    }
    held.latest = finger
    spot.current = keepInTown({
      x: held.spot.x - (finger.x - held.finger.x),
      y: held.spot.y - (finger.y - held.finger.y),
    })
    shift.setValue({ x: -spot.current.x, y: -spot.current.y })
  }

  function letGo() {
    const held = drag.current

    drag.current = null

    if (held == null) {
      return
    }

    glideTo(
      keepInTown({
        x: spot.current.x - held.speed.x * THROW_MILLISECONDS,
        y: spot.current.y - held.speed.y * THROW_MILLISECONDS,
      }),
    )
  }

  return (
    <View
      aria-hidden={true}
      onResponderGrant={takeMap}
      onResponderMove={moveMap}
      onResponderRelease={letGo}
      onResponderTerminate={letGo}
      onResponderTerminationRequest={keepFinger}
      onStartShouldSetResponder={takeFinger}
      style={[styles.map, DRAG_LOOK]}
    >
      <Animated.View
        style={[styles.middle, { transform: shift.getTranslateTransform() }]}
      >
        {/* A map is never mirrored, and neither is the lettering on it. */}
        <View dir="ltr" style={styles.drawing}>
          <TownDrawing />
        </View>
        {myPlace != null && <PlaceInTown place={myPlace} />}
      </Animated.View>
    </View>
  )
}

export function renderTown(map: LocationPickerMap) {
  return <TownMap {...map} />
}

interface PlaceInTownProps {
  place: RememberedPlace
}

function PlaceInTown({ place }: PlaceInTownProps) {
  const { x, y } = readSpot(MY_PLACE)
  const radius = Math.min(place.withinMeters / METERS_PER_POINT, TOWN_REACH)
  const ringPlace = {
    left: x - radius,
    top: y - radius,
    width: radius * 2,
    height: radius * 2,
    borderRadius: radius,
  }

  return (
    <View dir="ltr" style={[styles.ring, ringPlace]}>
      <View style={styles.ringColor} />
      <PlaceDot />
    </View>
  )
}

function TownDrawing() {
  return (
    <Svg
      fill="none"
      height={TOWN_REACH * 2}
      viewBox={`${-TOWN_REACH} ${-TOWN_REACH} ${TOWN_REACH * 2} ${TOWN_REACH * 2}`}
      width={TOWN_REACH * 2}
    >
      <G transform={`rotate(${TOWN_TURN})`}>
        <Path d={drawHouses()} fill={design.background} fillOpacity={0.5} />
        <Path
          d={drawStreets(false)}
          stroke={design.background}
          strokeWidth={8}
        />

        {/* The ground first, or the street below the park shows through it. */}
        <Path d={drawPark()} fill={design.secondary} />
        <Path d={drawPark()} fill={PARK_GREEN} fillOpacity={0.45} />
        <Path
          d="M232 -146C268 -190 262 -232 378 -286M240 -284C286 -262 322 -214 376 -146"
          stroke={design.background}
          strokeOpacity={0.75}
          strokeWidth={3}
        />

        <Path
          d={drawRiver()}
          stroke={WATER_BLUE}
          strokeOpacity={0.6}
          strokeWidth={RIVER_HALF_WIDTH * 2}
        />
        <Path
          d={drawStreets(true)}
          stroke={design.background}
          strokeWidth={15}
        />

        {NAME_PLACES.map(function nameStreetsHere(place) {
          return <StreetNames key={place.x} x={place.x} y={place.y} />
        })}
      </G>
    </Svg>
  )
}

// Each name stands several times along its street, so one is always in sight.
function StreetNames({ x, y }: TownSpot) {
  return (
    <G
      fill={design.mutedForeground}
      fontFamily="system-ui, sans-serif"
      fontSize={9.5}
      fontWeight="500"
    >
      {streetsAcross.map(function nameStreetAcross({ at, name }) {
        return (
          <SvgText key={name} x={x} y={at + 3}>
            {name}
          </SvgText>
        )
      })}
      {streetsDown.map(function nameStreetDown({ at, name }) {
        return (
          <SvgText
            key={name}
            transform={`translate(${at + 3}, ${y}) rotate(-90)`}
          >
            {name}
          </SvgText>
        )
      })}
    </G>
  )
}

// Only the main streets have a bridge.
function drawStreets(isMain: boolean): string {
  const parts: string[] = []

  for (const { at, main = false } of streetsDown) {
    if (main == isMain && isMain) {
      parts.push(`M${at} -800V800`)
    }

    if (main == isMain && isMain == false) {
      parts.push(`M${at} -800V${QUAY_NORTH}M${at} ${QUAY_SOUTH}V800`)
    }
  }

  for (const { at, main = false } of streetsAcross) {
    if (main == isMain) {
      parts.push(`M-800 ${at}H800`)
    }
  }

  return parts.join('')
}

function drawRiver(): string {
  const spots: string[] = []

  for (let x = -800; x <= 800; x += 20) {
    spots.push(`${x} ${readRiverMiddle(x).toFixed(1)}`)
  }

  return `M${spots.join('L')}`
}

function drawPark(): string {
  const { left, right, top, bottom } = PARK

  return `M${left} ${top}H${right}V${bottom}H${left}Z`
}

function drawHouses(): string {
  const houses: string[] = []

  for (const [column, street] of streetsDown.entries()) {
    const nextStreet = streetsDown[column + 1]

    for (const [row, crossing] of streetsAcross.entries()) {
      const nextCrossing = streetsAcross[row + 1]

      // On both sides of the river there is only grass.
      if (
        nextStreet == null ||
        nextCrossing == null ||
        crossing.at == QUAY_NORTH
      ) {
        continue
      }

      const start = street.at + 10
      const end = nextStreet.at - 10
      const top = crossing.at + 10
      const bottom = nextCrossing.at - 10
      const wall = start + (end - start) * readSplit(column, row)

      houses.push(
        `M${start} ${top}H${wall - 2}V${bottom}H${start}Z`,
        `M${wall + 2} ${top}H${end}V${bottom}H${wall + 2}Z`,
      )
    }
  }

  return houses.join('')
}

// Houses are never all the same width.
function readSplit(column: number, row: number): number {
  return 0.34 + ((column * 5 + row * 3) % 7) * 0.05
}

function keepInTown({ x, y }: TownSpot): TownSpot {
  return {
    x: Math.max(-FARTHEST, Math.min(x, FARTHEST)),
    y: Math.max(-FARTHEST, Math.min(y, FARTHEST)),
  }
}

function measureDistance(from: TownSpot, to: TownSpot): number {
  return Math.hypot(to.x - from.x, to.y - from.y)
}

function readFinger(event: GestureResponderEvent): Finger {
  const { pageX, pageY, timestamp } = event.nativeEvent

  return { x: pageX, y: pageY, time: timestamp }
}

function takeFinger() {
  return true
}

function keepFinger() {
  return false
}

interface WebDragLook extends ViewStyle {
  touchAction: 'none'
  cursor: 'pointer'
}

// A browser must be told that a finger on the map drags it and doesn't scroll.
const DRAG_LOOK: WebDragLook = { touchAction: 'none', cursor: 'pointer' }

const styles = StyleSheet.create({
  map: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: design.secondary,
    userSelect: 'none',
  },
  middle: {
    width: 0,
    height: 0,
  },
  drawing: {
    position: 'absolute',
    top: -TOWN_REACH,
    left: -TOWN_REACH,
    width: TOWN_REACH * 2,
    height: TOWN_REACH * 2,
  },
  ring: {
    position: 'absolute',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringColor: {
    ...StyleSheet.absoluteFill,
    opacity: 0.28,
    backgroundColor: PLACE_BLUE,
  },
})
