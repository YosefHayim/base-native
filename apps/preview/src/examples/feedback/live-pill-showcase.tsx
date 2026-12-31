import { useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { LivePill } from 'touchmade/live-pill'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'
import { useTimeScale } from 'touchmade/use-reduced-motion'

import copy from '@/copy/live-pill.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const words = copy.showcase

type DeliveryStep = (typeof words.steps)[number]

interface StepMarkProps {
  mark: string
}

interface DeliveryCardProps {
  step: DeliveryStep
}

interface RouteMapProps {
  way: number
}

interface MapPoint {
  x: number
  y: number
}

export function LivePillShowcase() {
  const [stepIndex, setStepIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  const step = words.steps[stepIndex]

  if (step == null) {
    return null
  }

  const isAtDoor = stepIndex == words.steps.length - 1

  function showNextStep() {
    if (isAtDoor) {
      setStepIndex(0)
      return
    }

    setStepIndex(stepIndex + 1)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.screen}>
        <LivePill
          color={DELIVERY_GREEN}
          description={step.description}
          words={{ details: words.details, progress: words.progress }}
          layout={pickLayout(isAtDoor)}
          leading={<StepMark mark={step.mark} />}
          onOpenChange={setIsOpen}
          open={isOpen}
          progress={step.progress}
          style={styles.pillPlace}
          title={step.title}
        >
          <DeliveryCard step={step} />
        </LivePill>

        <OrderSummary />

        <Button
          entrance="none"
          label={step.next}
          onPress={showNextStep}
          variant="outline"
        />
      </View>
    </ShowcaseSheet>
  )
}

function OrderSummary() {
  return (
    <View style={styles.order}>
      <View style={styles.heading}>
        <Text style={styles.restaurant}>{words.restaurant}</Text>
        <Text style={styles.quiet}>{words.orderLine}</Text>
      </View>

      <View style={styles.dishes}>
        {words.dishes.map(function showDish(dish) {
          return (
            <View key={dish.name} style={styles.row}>
              <Text style={styles.dish}>{dish.name}</Text>
              <Text style={styles.price}>{dish.price}</Text>
            </View>
          )
        })}
      </View>

      <View style={[styles.row, styles.total]}>
        <Text style={styles.totalWords}>{words.totalName}</Text>
        <Text style={styles.totalWords}>{words.totalPrice}</Text>
      </View>
    </View>
  )
}

function DeliveryCard({ step }: DeliveryCardProps) {
  const [isCalling, setIsCalling] = useState(false)

  function startOrEndCall() {
    setIsCalling(isCalling == false)
  }

  return (
    <View style={styles.card}>
      <RouteMap way={step.way} />

      <View style={styles.riderRow}>
        <View style={styles.face}>
          <Text style={styles.initials}>{words.riderInitials}</Text>
        </View>

        <View style={styles.riderWords}>
          <Text numberOfLines={1} style={styles.riderName}>
            {words.rider}
          </Text>
          <Text numberOfLines={1} style={styles.riderLine}>
            {pickRiderLine(isCalling, step)}
          </Text>
        </View>

        <Button
          entrance="none"
          label={pickCallLabel(isCalling)}
          onPress={startOrEndCall}
          size="sm"
          style={styles.call}
          variant="secondary"
        />
      </View>
    </View>
  )
}

// Streets are the dark ground showing between lighter blocks.
function RouteMap({ way }: RouteMapProps) {
  const travelled = useRidingShare(way)
  const riderPlace = readRiderPlace(travelled)

  return (
    <View
      accessibilityLabel={words.map}
      accessibilityRole="image"
      accessible={true}
      style={styles.map}
    >
      <Svg fill="none" height="100%" viewBox="0 0 300 124" width="100%">
        {BLOCKS.map(function drawBlock(block) {
          return (
            <Rect
              fill={design.viewerControl}
              height={block.height}
              key={`${block.x} ${block.y}`}
              opacity={0.72}
              rx={5}
              width={block.width}
              x={block.x}
              y={block.y}
            />
          )
        })}

        <Path
          d={routePath}
          stroke={design.viewerInk}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={0.34}
          strokeWidth={4}
        />
        <Path
          d={routePath}
          stroke={DELIVERY_GREEN}
          strokeDasharray={routeLength}
          strokeDashoffset={routeLength * (1 - travelled)}
          strokeLinejoin="round"
          strokeWidth={4}
        />

        <Circle
          cx={ROUTE_START.x}
          cy={ROUTE_START.y}
          fill={design.viewerBackground}
          r={4}
          stroke={DELIVERY_GREEN}
          strokeWidth={3}
        />

        <Circle
          cx={ROUTE_END.x}
          cy={ROUTE_END.y}
          fill={design.viewerInk}
          r={11}
        />
        <Path
          d="M268.5 32.6 L274 27.8 L279.5 32.6 V38 H268.5 Z"
          fill={design.viewerBackground}
          stroke={design.viewerBackground}
          strokeLinejoin="round"
          strokeWidth={1.4}
        />

        <Circle
          cx={riderPlace.x}
          cy={riderPlace.y}
          fill={DELIVERY_GREEN}
          opacity={0.26}
          r={14}
        />
        <Circle
          cx={riderPlace.x}
          cy={riderPlace.y}
          fill={DELIVERY_GREEN}
          r={7}
          stroke={design.viewerInk}
          strokeWidth={2.5}
        />
      </Svg>
    </View>
  )
}

function useRidingShare(way: number): number {
  const timeScale = useTimeScale()
  const [shownShare, setShownShare] = useState(way)
  const riding = useAnimatedValue(way)

  useEffect(
    function rideOn() {
      const listener = riding.addListener(function showRider({ value }) {
        setShownShare(value)
      })

      const ride = Animated.timing(riding, {
        toValue: way,
        duration: RIDE_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      })

      ride.start()

      return function stopRiding() {
        ride.stop()
        riding.removeListener(listener)
      }
    },
    [way, riding, timeScale],
  )

  return shownShare
}

export function StepMark({ mark }: StepMarkProps) {
  return (
    <Svg fill="none" height={20} viewBox="0 0 20 20" width={20}>
      <Path
        d={pickMarkPath(mark)}
        stroke={DELIVERY_GREEN}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.7}
      />
    </Svg>
  )
}

function pickMarkPath(mark: string): string {
  switch (mark) {
    case 'pot':
      return POT_PATH

    case 'bike':
      return BIKE_PATH

    default:
      return DOOR_PATH
  }
}

function pickLayout(isAtDoor: boolean): 'resting' | 'compact' {
  if (isAtDoor) {
    return 'resting'
  }

  return 'compact'
}

function pickRiderLine(isCalling: boolean, step: DeliveryStep): string {
  if (isCalling) {
    return words.calling
  }

  return step.riderLine
}

function pickCallLabel(isCalling: boolean): string {
  if (isCalling) {
    return words.endCall
  }

  return words.call
}

// The pill is black in both themes, so its one accent is the same in both.
export const DELIVERY_GREEN = '#4ade99'
const RIDE_MILLISECONDS = 1100

const POT_PATH =
  'M3.6 9.2 H16.4 V12.6 A3.4 3.4 0 0 1 13 16 H7 A3.4 3.4 0 0 1 3.6 12.6 Z M1.8 11 H3.6 M16.4 11 H18.2 M7.6 6.4 C6.6 5.4 8.6 4.6 7.6 3.4 M12 6.4 C11 5.4 13 4.6 12 3.4'
const BIKE_PATH =
  'M7.6 13.6 A2.8 2.8 0 1 1 2 13.6 A2.8 2.8 0 1 1 7.6 13.6 Z M18 13.6 A2.8 2.8 0 1 1 12.4 13.6 A2.8 2.8 0 1 1 18 13.6 Z M4.8 13.6 L7.2 8 H12.8 L9.6 13.6 L7.2 8 M15.2 13.6 L12.4 5.6 H14.4 M6 8 H8.2'
const DOOR_PATH =
  'M3 17 H17 M5.4 17 V4.6 A1.6 1.6 0 0 1 7 3 H13 A1.6 1.6 0 0 1 14.6 4.6 V17 M11.6 10 V11'

const BLOCKS = [
  { x: 0, y: 0, width: 86, height: 32 },
  { x: 0, y: 42, width: 86, height: 45 },
  { x: 0, y: 97, width: 86, height: 27 },
  { x: 96, y: 0, width: 82, height: 32 },
  { x: 96, y: 42, width: 36, height: 82 },
  { x: 142, y: 42, width: 36, height: 45 },
  { x: 142, y: 97, width: 36, height: 27 },
  { x: 188, y: 0, width: 81, height: 55 },
  { x: 188, y: 65, width: 81, height: 22 },
  { x: 188, y: 97, width: 81, height: 27 },
  { x: 279, y: 0, width: 21, height: 87 },
  { x: 279, y: 97, width: 21, height: 27 },
]

const ROUTE_START = { x: 22, y: 92 }
const ROUTE_END = { x: 274, y: 33 }

const TURN_RADIUS = 9
const TURN_SHARES = [0, 0.2, 0.4, 0.6, 0.8, 1]

const ROUTE = [
  ROUTE_START,
  ...roundTurn(ROUTE_START, { x: 91, y: 92 }, { x: 91, y: 37 }),
  ...roundTurn({ x: 91, y: 92 }, { x: 91, y: 37 }, { x: 183, y: 37 }),
  ...roundTurn({ x: 91, y: 37 }, { x: 183, y: 37 }, { x: 183, y: 60 }),
  ...roundTurn({ x: 183, y: 37 }, { x: 183, y: 60 }, { x: 274, y: 60 }),
  ...roundTurn({ x: 183, y: 60 }, { x: 274, y: 60 }, ROUTE_END),
  ROUTE_END,
]

function moveToward(from: MapPoint, target: MapPoint, distance: number) {
  const share = distance / measureStretch(from, target)

  return {
    x: from.x + (target.x - from.x) * share,
    y: from.y + (target.y - from.y) * share,
  }
}

// Points along the bend, so the rider goes around the corner.
function roundTurn(before: MapPoint, corner: MapPoint, after: MapPoint) {
  const bendStart = moveToward(corner, before, TURN_RADIUS)
  const bendEnd = moveToward(corner, after, TURN_RADIUS)

  return TURN_SHARES.map(function readBendPoint(share) {
    const rest = 1 - share

    return {
      x:
        rest * rest * bendStart.x +
        2 * rest * share * corner.x +
        share * share * bendEnd.x,
      y:
        rest * rest * bendStart.y +
        2 * rest * share * corner.y +
        share * share * bendEnd.y,
    }
  })
}

const routePath = writeRoutePath()
const routeLength = measureRoute()

function writeRoutePath(): string {
  const corners = ROUTE.map(function writeCorner(corner) {
    return `${corner.x} ${corner.y}`
  })

  return `M${corners.join(' L')}`
}

function measureStretch(from: MapPoint, to: MapPoint): number {
  return Math.hypot(to.x - from.x, to.y - from.y)
}

function measureRoute(): number {
  let length = 0
  let lastPoint = ROUTE_START

  for (const point of ROUTE) {
    length += measureStretch(lastPoint, point)
    lastPoint = point
  }

  return length
}

function readRiderPlace(travelled: number): MapPoint {
  let distanceLeft = routeLength * travelled
  let lastPoint = ROUTE_START

  for (const point of ROUTE) {
    const stretch = measureStretch(lastPoint, point)

    if (distanceLeft < stretch) {
      return moveToward(lastPoint, point, distanceLeft)
    }

    distanceLeft -= stretch
    lastPoint = point
  }

  return ROUTE_END
}

const styles = StyleSheet.create({
  screen: {
    gap: 20,
  },
  pillPlace: {
    position: 'absolute',
    zIndex: 1,
    top: -8,
    start: -8,
    end: -8,
    width: 'auto',
  },
  order: {
    gap: 22,
    paddingTop: 64,
  },
  heading: {
    gap: 4,
  },
  restaurant: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  dishes: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  dish: {
    color: design.foreground,
    fontSize: 15,
  },
  price: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  total: {
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  totalWords: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  card: {
    gap: 14,
  },
  call: {
    outlineColor: design.viewerInk,
  },
  map: {
    aspectRatio: 300 / 124,
    overflow: 'hidden',
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  riderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  face: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: design.viewerControlPressed,
  },
  initials: {
    color: design.viewerInk,
    fontSize: 13,
    fontWeight: '600',
  },
  riderWords: {
    flex: 1,
  },
  riderName: {
    color: design.viewerInk,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 20,
  },
  riderLine: {
    color: design.viewerInk,
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.62,
  },
})
