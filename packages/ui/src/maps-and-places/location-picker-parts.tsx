import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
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

export interface LocationPickerProps {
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

export interface PlaceWords {
  title: string
  line: string
}

type MyPlace = 'unknown' | 'looking' | 'missing'

export function useLocationPicker({
  children,
  value,
  defaultValue = NOWHERE,
  onValueChange,
  onFindAddress,
  onFindMyPlace,
  onConfirm,
  stepMeters = 10,
  words: passedWords,
  disabled = false,
}: LocationPickerProps) {
  const vibrate = useVibration()
  const words = useWords(
    'locationPicker',
    englishLocationPickerWords,
    passedWords,
  )
  const [point, goTo] = useOwnValue(value, defaultValue, onValueChange)
  const [isMoving, setIsMoving] = useState(false)
  const [myPlace, setMyPlace] = useState<MyPlace>('unknown')

  const moveCount = useRef(0)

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

  function pickProblem() {
    if (myPlace == 'missing') {
      return words.myPlaceFailed
    }

    return address?.problem
  }

  const place = describePlace()
  const problem = pickProblem()
  let news = words.findingAddress

  if (place != null) {
    news = `${place.title}. ${problem ?? place.line}`
  }

  return {
    words,
    place,
    problem,
    news,
    isMoving,
    isLookingForMyPlace: myPlace == 'looking',
    hasFailed: found?.hasFailed == true,
    cannotConfirm: canConfirm == false || address?.problem != null,
    map: renderMap(),
    moveMap,
    goToMyPlace,
    confirm,
    tryAgain,
  }
}

interface MapPinAreaProps {
  words: LocationPickerWords
  moveMap: (direction: MapDirection, steps?: number) => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// Lies over the map. The keys and a screen reader move the map here.
export function MapPinArea({
  words,
  moveMap,
  style,
  children,
}: MapPinAreaProps) {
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

  return (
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
      style={style}
      tabIndex={0}
    >
      {children}
    </View>
  )
}

interface MyPlaceButtonProps {
  label: string
  isLooking: boolean
  disabled: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function MyPlaceButton({
  label,
  isLooking,
  disabled,
  onPress,
  style,
  pressedStyle,
  children,
}: MyPlaceButtonProps) {
  function pickStyle({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-busy={isLooking}
      aria-disabled={disabled}
      disabled={disabled || isLooking}
      onPress={onPress}
      style={pickStyle}
    >
      {children}
    </Pressable>
  )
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
