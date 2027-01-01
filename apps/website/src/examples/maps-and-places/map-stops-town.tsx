import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg'
import { design } from 'touchmade/design'
import type { MapStop, MapStopsView } from 'touchmade/map-stops'
import { MapStopPin } from 'touchmade/map-stops'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import copy from '@/copy/map-stops.json'
import {
  METERS_PER_POINT,
  pickNeighborhood,
  START_ID,
  type TownSpot,
  type TownSpots,
} from '@/examples/maps-and-places/map-stops-around-you'
import { PLACE_BLUE, PlaceDot } from '@/place/place-dot'
import type { RememberedPlace } from '@/place/remembered-place'

const TOWN_WIDTH = 420
const TOWN_HEIGHT = 560
const TOWN_MIDDLE = { x: 210, y: 236 }
const TURN = `rotate(-8 ${TOWN_MIDDLE.x} ${TOWN_MIDDLE.y})`
const ACROSS = [-180, -112, -44, 20, 88, 148, 214, 272, 336, 400, 468, 540]
const DOWN = [
  -160, -88, -10, 62, 118, 180, 238, 300, 362, 430, 500, 566, 636, 700, 768,
]
const MAIN_ACROSS = [-44, 148, 336]
const MAIN_DOWN = [362, 636]
const PIN_SIDE = 28
const PRESS_SIDE = 44
const POINTS_PER_MINUTE = 13
const LOOK_AROUND_MILLISECONDS = 420
const SMALLEST_SCALE = 0.62
const PARK_GREEN = '#6fa978'
const WATER_BLUE = '#6f9fce'

// Every stop stands on a crossing, so the way between two follows the streets.
const VELDEN: TownSpots = {
  hotel: { x: 148, y: 362 },
  bakery: { x: 214, y: 300 },
  museum: { x: 272, y: 118 },
  market: { x: 148, y: 180 },
  garden: { x: 336, y: 238 },
}

export function readWalkingMinutes(from: MapStop, to: MapStop): number {
  const start = readSpot(VELDEN, from.id)
  const end = readSpot(VELDEN, to.id)
  const distance = Math.abs(end.x - start.x) + Math.abs(end.y - start.y)

  return Math.round(distance / POINTS_PER_MINUTE)
}

interface TownMapProps {
  view: MapStopsView
  spots: TownSpots
  // Where somebody really is. They stand on the first stop.
  myPlace: RememberedPlace | null
}

// A drawn town in place of the map of an app.
function TownMap({ view: stopsView, spots, myPlace }: TownMapProps) {
  const { stops, value, onValueChange, coveredBottom } = stopsView
  const [size, setSize] = useState({ width: 290, height: 480 })
  const openHeight = size.height - coveredBottom
  const wholeWay = Math.min(openHeight / 330, size.width / 296)
  const scale = Math.min(Math.max(wholeWay, SMALLEST_SCALE), 1)
  const view = useMovingView({ scale, middle: openHeight / 2 })

  const place = {
    transform: [
      { translateX: size.width / 2 },
      { translateY: view.middle },
      { scale: view.scale },
    ],
  }

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setSize({ width, height })
  }

  const route = stops.map(function readStopSpot(planned) {
    return readSpot(spots, planned.stop.id)
  })

  return (
    <View onLayout={rememberSize} style={styles.map}>
      <Animated.View aria-hidden={true} style={[styles.middle, place]}>
        {/* A map is never mirrored, and neither is the lettering on it. */}
        <View dir="ltr" style={styles.drawing}>
          <TownDrawing
            route={route}
            withinMeters={myPlace?.withinMeters ?? 0}
          />
        </View>
      </Animated.View>

      {stops.map(function renderPin(planned) {
        const { stop, position } = planned
        const spot = turnSpot(readSpot(spots, stop.id))
        const isChosen = stop.id == value
        const isMyPlace = myPlace != null && stop.id == START_ID

        const translateX = Animated.add(
          size.width / 2,
          Animated.multiply(view.scale, spot.x - TOWN_MIDDLE.x),
        )
        const translateY = Animated.add(
          view.middle,
          Animated.multiply(view.scale, spot.y - TOWN_MIDDLE.y),
        )

        function choose() {
          onValueChange(stop.id)
        }

        return (
          <Animated.View
            key={stop.id}
            style={[
              styles.middle,
              isChosen && styles.above,
              { transform: [{ translateX }, { translateY }] },
            ]}
          >
            <Pressable
              accessibilityLabel={`${copy.pinLabel} ${position}, ${stop.label}`}
              accessibilityRole="button"
              aria-pressed={isChosen}
              onPress={choose}
              style={styles.pin}
            >
              {isMyPlace && <PlaceDot chosen={isChosen} />}
              {isMyPlace == false && (
                <MapStopPin chosen={isChosen} number={position} />
              )}
            </Pressable>
          </Animated.View>
        )
      })}
    </View>
  )
}

export function renderTown(view: MapStopsView) {
  return <TownMap myPlace={null} spots={VELDEN} view={view} />
}

export function createTownAround(place: RememberedPlace) {
  const spots = pickNeighborhood(place)

  return function renderTownAroundYou(view: MapStopsView) {
    return <TownMap myPlace={place} spots={spots} view={view} />
  }
}

interface TownDrawingProps {
  route: readonly TownSpot[]
  // How far around the first stop somebody can really be.
  withinMeters: number
}

function TownDrawing({ route, withinMeters }: TownDrawingProps) {
  const way = drawWay(route)
  const [start = TOWN_MIDDLE] = route

  return (
    <Svg
      fill="none"
      height={TOWN_HEIGHT}
      style={styles.overflowing}
      viewBox={`0 0 ${TOWN_WIDTH} ${TOWN_HEIGHT}`}
      width={TOWN_WIDTH}
    >
      <G transform={TURN}>
        <Path d={drawBlocks()} fill={design.background} fillOpacity={0.55} />
        <Path
          d="M280 186H328V294H280Z"
          fill={PARK_GREEN}
          fillOpacity={0.42}
          stroke={PARK_GREEN}
          strokeLinejoin="round"
          strokeOpacity={0.42}
          strokeWidth={8}
        />
        <Path
          d="M284 290C300 262 292 236 324 192M284 214C300 226 312 246 326 268"
          stroke={design.background}
          strokeOpacity={0.7}
          strokeWidth={2}
        />

        <Path
          d={drawStreets('small')}
          stroke={design.background}
          strokeWidth={8}
        />
        <Path
          d={drawStreets('main')}
          stroke={design.background}
          strokeWidth={15}
        />

        <Path
          d="M-320 250C-200 260 -140 170 -60 150S40 60 104 40S230 30 290 -30S330 -160 350 -300"
          stroke={WATER_BLUE}
          strokeOpacity={0.55}
          strokeWidth={30}
        />
        <Path
          d="M88 -20V90M148 -20V70M20 62H88"
          stroke={design.background}
          strokeWidth={8}
        />

        <SvgText
          fill={design.mutedForeground}
          fontFamily="system-ui, sans-serif"
          fontSize={9}
          fontWeight="500"
          x={222}
          y={365}
        >
          {copy.mainStreet}
        </SvgText>
        {withinMeters > 0 && (
          <Circle
            cx={start.x}
            cy={start.y}
            fill={PLACE_BLUE}
            fillOpacity={0.28}
            r={withinMeters / METERS_PER_POINT}
          />
        )}
        <Rect
          fill={design.mutedForeground}
          fillOpacity={0.28}
          height={14}
          rx={2}
          width={22}
          x={292}
          y={134}
        />

        <Path
          d={way}
          stroke={design.background}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={10}
        />
        <Path
          d={way}
          stroke={design.primaryInk}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={5}
        />
      </G>
    </Svg>
  )
}

interface MapView {
  scale: number
  middle: number
}

// Like a real map, the town moves out of the way of the open sheet.
function useMovingView({ scale, middle }: MapView) {
  const isMotionReduced = useReducedMotion()
  const [shown] = useState(function createView() {
    return {
      scale: new Animated.Value(scale),
      middle: new Animated.Value(middle),
    }
  })

  useEffect(
    function lookAround() {
      const move = {
        duration: LOOK_AROUND_MILLISECONDS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      }

      if (isMotionReduced) {
        move.duration = 0
      }

      Animated.parallel([
        Animated.timing(shown.scale, { ...move, toValue: scale }),
        Animated.timing(shown.middle, { ...move, toValue: middle }),
      ]).start()
    },
    [isMotionReduced, middle, scale, shown],
  )

  return shown
}

function readSpot(spots: TownSpots, id: string): TownSpot {
  return spots[id] ?? TOWN_MIDDLE
}

function turnSpot({ x, y }: TownSpot): TownSpot {
  const angle = (-8 * Math.PI) / 180
  const across = x - TOWN_MIDDLE.x
  const down = y - TOWN_MIDDLE.y

  return {
    x: TOWN_MIDDLE.x + across * Math.cos(angle) - down * Math.sin(angle),
    y: TOWN_MIDDLE.y + across * Math.sin(angle) + down * Math.cos(angle),
  }
}

function drawWay(route: readonly TownSpot[]): string {
  const [start, ...others] = route

  if (start == null) {
    return ''
  }

  const legs = others.map(function drawLeg({ x, y }) {
    return `H${x}V${y}`
  })

  return `M${start.x} ${start.y}${legs.join('')}`
}

function drawStreets(kind: 'small' | 'main'): string {
  const streets: string[] = []

  for (const x of ACROSS) {
    if (MAIN_ACROSS.includes(x) == (kind == 'main')) {
      streets.push(`M${x} -300V900`)
    }
  }

  for (const y of DOWN) {
    if (MAIN_DOWN.includes(y) == (kind == 'main')) {
      streets.push(`M-300 ${y}H700`)
    }
  }

  return streets.join('')
}

function drawBlocks(): string {
  const blocks: string[] = []

  for (const [column, start] of ACROSS.entries()) {
    const end = ACROSS[column + 1]

    for (const [row, top] of DOWN.entries()) {
      const bottom = DOWN[row + 1]

      if (end == null || bottom == null) {
        continue
      }

      const middle = start + (end - start) * readSplit(column, row)
      const inside = { top: top + 10, bottom: bottom - 10 }

      blocks.push(
        `M${start + 10} ${inside.top}H${middle - 2}V${inside.bottom}H${start + 10}Z`,
        `M${middle + 2} ${inside.top}H${end - 10}V${inside.bottom}H${middle + 2}Z`,
      )
    }
  }

  return blocks.join('')
}

// Houses are never all the same width.
function readSplit(column: number, row: number): number {
  return 0.36 + ((column * 5 + row * 3) % 7) * 0.045
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: design.secondary,
  },
  // Everything hangs on one point, which stands in the middle of the free part.
  middle: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 0,
    height: 0,
  },
  above: {
    zIndex: 1,
  },
  drawing: {
    position: 'absolute',
    top: -TOWN_MIDDLE.y,
    left: -TOWN_MIDDLE.x,
    width: TOWN_WIDTH,
    height: TOWN_HEIGHT,
  },
  overflowing: {
    overflow: 'visible',
  },
  pin: {
    position: 'absolute',
    top: -PRESS_SIDE / 2,
    left: -PRESS_SIDE / 2,
    padding: (PRESS_SIDE - PIN_SIDE) / 2,
    borderRadius: PRESS_SIDE / 2,
  },
})
