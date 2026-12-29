import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { Skeleton } from '../feedback/skeleton'
import { Spinner } from '../feedback/spinner'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { LocationPickerPin } from './location-picker-pin'
import {
  formatPoint,
  isSamePlace,
  type MapPoint,
  movePoint,
} from './location-picker-points'
import {
  englishLocationPickerWords,
  type LocationPickerWords,
} from './location-picker-words'
import {
  type FindAddress,
  type PickedAddress,
  useFoundAddress,
} from './use-found-address'

export type { MapPoint } from './location-picker-points'
export type { FindAddress, PickedAddress } from './use-found-address'

// What the map of the app needs, and what it has to tell.
export interface LocationPickerMap {
  // The middle of the map. Go there when it changes.
  point: MapPoint
  onMoveStart: () => void
  onMoveEnd: (point: MapPoint) => void
}

export interface PickedLocation {
  point: MapPoint
  address: PickedAddress | null
}

interface LocationPickerProps {
  children: ReactNode | ((map: LocationPickerMap) => ReactNode)
  value?: MapPoint
  defaultValue?: MapPoint
  onValueChange?: (point: MapPoint) => void
  onFindAddress: FindAddress
  // Without it there is no button for it. Null means that it isn't known.
  onFindMyPlace?: () => Promise<MapPoint | null>
  onConfirm?: (location: PickedLocation) => void
  // How far an arrow key moves the map.
  stepMeters?: number
  words?: SomeWords<LocationPickerWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type MyPlace = 'unknown' | 'looking' | 'missing'

export function LocationPicker({
  children,
  value,
  defaultValue = NOWHERE,
  onValueChange,
  onFindAddress,
  onFindMyPlace,
  onConfirm,
  stepMeters = 10,
  words: ownWords,
  disabled = false,
  style,
  entrance,
}: LocationPickerProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const words = useWords('locationPicker', englishLocationPickerWords, ownWords)
  const [storedPoint, setStoredPoint] = useState(defaultValue)
  const [isMoving, setIsMoving] = useState(false)
  const [myPlace, setMyPlace] = useState<MyPlace>('unknown')

  const moveCount = useRef(0)

  const point = value ?? storedPoint

  // By a finger, by the keys, or by the app after a search.
  // biome-ignore lint/correctness/useExhaustiveDependencies: every new place counts
  useEffect(
    function countMove() {
      moveCount.current += 1
    },
    [isMoving, point.latitude, point.longitude],
  )

  const { found, tryAgain } = useFoundAddress({
    point,
    isMoving,
    onFindAddress,
  })
  const address = found?.address ?? null
  const canConfirm = found != null && isMoving == false && disabled == false

  function renderMap() {
    if (typeof children != 'function') {
      return children
    }

    return children({ point, onMoveStart: lift, onMoveEnd: land })
  }

  function goTo(nextPoint: MapPoint) {
    setStoredPoint(nextPoint)
    onValueChange?.(nextPoint)
  }

  function lift() {
    setIsMoving(true)
    setMyPlace('unknown')
  }

  function land(nextPoint: MapPoint) {
    setIsMoving(false)
    vibrate('tick')

    // The map reports its own arrival too, and that is no new place.
    if (isSamePlace(point, nextPoint) == false) {
      goTo(nextPoint)
    }
  }

  async function goToMyPlace() {
    const movesAtStart = moveCount.current

    setMyPlace('looking')

    let nextPoint: MapPoint | null = null

    try {
      nextPoint = (await onFindMyPlace?.()) ?? null
    } catch {
      nextPoint = null
    }

    // Somebody who moved the map since then has chosen another place.
    if (moveCount.current != movesAtStart) {
      setMyPlace('unknown')
      return
    }

    if (nextPoint == null) {
      setMyPlace('missing')
      return
    }

    setMyPlace('unknown')
    goTo(nextPoint)
  }

  function moveMap(direction: MapDirection, steps = 1) {
    if (disabled) {
      return
    }

    const { east, north } = METERS_TOWARD[direction]
    const meters = stepMeters * steps

    goTo(movePoint(point, { east: east * meters, north: north * meters }))
  }

  // A map is never mirrored, so the arrows mean the same in every language.
  function handleKeyDown(event: KeyDownEvent) {
    const { key, shiftKey } = event.nativeEvent
    const direction = readKeyDirection(key)

    if (direction == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()

    if (shiftKey) {
      moveMap(direction, STEPS_WITH_SHIFT)
      return
    }

    moveMap(direction)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    const direction = MAP_DIRECTIONS.find(function isNamed(candidate) {
      return candidate == event.nativeEvent.actionName
    })

    if (direction != null) {
      moveMap(direction)
    }
  }

  function confirm() {
    if (canConfirm) {
      onConfirm?.({ point, address })
    }
  }

  function describePlace(): PlaceWords | null {
    if (found == null) {
      return null
    }

    if (found.hasFailed) {
      return { title: words.addressFailed, line: formatPoint(point) }
    }

    if (address == null) {
      return { title: words.noAddress, line: formatPoint(point) }
    }

    return { title: address.title, line: address.description ?? '' }
  }

  const place = describePlace()
  const problem = pickProblem({ address, myPlace, words })
  let news = words.findingAddress

  if (place != null) {
    news = `${place.title}. ${problem ?? place.line}`
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View style={looks.map}>
        {renderMap()}

        <View
          accessibilityActions={[
            { name: 'north', label: words.moveNorth },
            { name: 'south', label: words.moveSouth },
            { name: 'east', label: words.moveEast },
            { name: 'west', label: words.moveWest },
          ]}
          accessibilityLabel={words.map}
          accessible={true}
          onAccessibilityAction={handleAccessibilityAction}
          onKeyDown={handleKeyDown}
          pointerEvents="none"
          role="application"
          style={looks.pinLayer}
          tabIndex={0}
        >
          <LocationPickerPin lifted={isMoving} />
        </View>

        {onFindMyPlace != null && (
          <Pressable
            accessibilityLabel={words.myPlace}
            accessibilityRole="button"
            accessibilityState={{ busy: myPlace == 'looking', disabled }}
            disabled={disabled || myPlace == 'looking'}
            onPress={goToMyPlace}
            style={function pickStyle({ pressed }) {
              return [looks.myPlace, pressed && looks.pressed]
            }}
          >
            {myPlace == 'looking' && <Spinner entrance="none" size="sm" />}
            {myPlace != 'looking' && <MyPlaceSign />}
          </Pressable>
        )}
      </View>

      <View style={looks.panel}>
        <PlaceLines isMoving={isMoving} place={place} problem={problem} />

        {found?.hasFailed == true && (
          <Button
            entrance="none"
            label={words.tryAgain}
            onPress={tryAgain}
            size="lg"
            variant="outline"
          />
        )}

        <Button
          disabled={canConfirm == false || address?.problem != null}
          entrance="none"
          label={words.confirm}
          onPress={confirm}
          size="lg"
        />
      </View>

      <Announcement words={news} />
    </Entrance>
  )
}

interface PlaceWords {
  title: string
  line: string
}

interface PlaceLinesProps {
  place: PlaceWords | null
  problem: string | undefined
  isMoving: boolean
}

// Always the same height, so the map above never moves by itself.
function PlaceLines({ place, problem, isMoving }: PlaceLinesProps) {
  const looks = useLooks(describeLooks)

  if (place == null) {
    return (
      <View aria-hidden={true} style={[looks.lines, isMoving && looks.faded]}>
        <View style={looks.titleRoom}>
          <Skeleton entrance="none" style={looks.titleSkeleton} />
        </View>
        <View style={looks.lineRoom}>
          <Skeleton entrance="none" style={looks.lineSkeleton} />
        </View>
      </View>
    )
  }

  return (
    <View style={[looks.lines, isMoving && looks.faded]}>
      <Text numberOfLines={1} style={looks.title}>
        {place.title}
      </Text>

      {problem != null && (
        <Text numberOfLines={1} style={[looks.line, looks.problem]}>
          {problem}
        </Text>
      )}
      {problem == null && (
        <Text numberOfLines={1} style={looks.line}>
          {place.line}
        </Text>
      )}
    </View>
  )
}

function MyPlaceSign() {
  const design = useDesign()

  return (
    <Svg
      fill="none"
      height={22}
      stroke={design.foreground}
      strokeLinecap="round"
      strokeWidth={1.75}
      viewBox="0 0 24 24"
      width={22}
    >
      <Circle cx={12} cy={12} r={7} />
      <Path d="M12 2V5M12 19V22M2 12H5M19 12H22" />
      <Circle cx={12} cy={12} fill={design.foreground} r={2.5} stroke="none" />
    </Svg>
  )
}

interface ProblemSource {
  address: PickedAddress | null
  myPlace: MyPlace
  words: LocationPickerWords
}

function pickProblem({ address, myPlace, words }: ProblemSource) {
  if (myPlace == 'missing') {
    return words.myPlaceFailed
  }

  return address?.problem
}

type MapDirection = 'north' | 'south' | 'east' | 'west'

const MAP_DIRECTIONS: readonly MapDirection[] = [
  'north',
  'south',
  'east',
  'west',
]

const METERS_TOWARD = {
  north: { east: 0, north: 1 },
  south: { east: 0, north: -1 },
  east: { east: 1, north: 0 },
  west: { east: -1, north: 0 },
}

function readKeyDirection(key: string): MapDirection | undefined {
  switch (key) {
    case 'ArrowUp':
      return 'north'

    case 'ArrowDown':
      return 'south'

    case 'ArrowRight':
      return 'east'

    case 'ArrowLeft':
      return 'west'

    default:
      return undefined
  }
}

const NOWHERE: MapPoint = { latitude: 0, longitude: 0 }
const STEPS_WITH_SHIFT = 5
const DEFAULT_HEIGHT = 520
const MY_PLACE_SIDE = 48

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      height: DEFAULT_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    map: {
      flex: 1,
      overflow: 'hidden',
      backgroundColor: design.secondary,
    },
    pinLayer: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      outlineOffset: -4,
    },
    myPlace: {
      position: 'absolute',
      end: 14,
      bottom: 14,
      width: MY_PLACE_SIDE,
      height: MY_PLACE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: MY_PLACE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    pressed: {
      transform: [{ scale: 0.95 }],
    },
    panel: {
      gap: 14,
      padding: 18,
      borderTopWidth: 1,
      borderTopColor: design.border,
      backgroundColor: design.background,
    },
    lines: {
      gap: 2,
    },
    faded: {
      opacity: 0.45,
    },
    title: {
      color: design.foreground,
      fontSize: 20,
      lineHeight: 26,
      fontWeight: '600',
      letterSpacing: -0.4,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 20,
    },
    problem: {
      color: design.destructiveInk,
      fontWeight: '500',
    },
    titleRoom: {
      height: 26,
      justifyContent: 'center',
    },
    lineRoom: {
      height: 20,
      justifyContent: 'center',
    },
    titleSkeleton: {
      width: 190,
      height: 18,
    },
    lineSkeleton: {
      width: 130,
      height: 13,
    },
  })

  return looks
}

prepareLooks(describeLooks)
