import { type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { ReorderMove } from '../lists-and-tables/reorder-list-words'
import type { EntrancePreset } from '../motion/entrance'
import { formatClockTime } from './journey-line-route'
import { readCoveredBottom } from './map-stops-sheet'
import {
  type MapStop,
  orderStops,
  type PlannedStop,
  planStops,
  type ReadTravelMinutes,
} from './map-stops-times'
import { englishMapStopsWords, type MapStopsWords } from './map-stops-words'

// What the map of the app needs to draw the same as the list.
export interface MapStopsView {
  stops: readonly PlannedStop[]
  value: string | null
  onValueChange: (value: string | null) => void
  // What the sheet covers, for the padding of the map.
  coveredBottom: number
}

// The list of stops says itself how a stop moves.
interface MapStopsOwnWords extends MapStopsWords {
  describeMove: (move: ReorderMove) => string
}

export interface MapStopsProps {
  children?: ReactNode | ((view: MapStopsView) => ReactNode)
  stops?: readonly MapStop[]
  defaultStops?: readonly MapStop[]
  onStopsChange?: (stops: MapStop[]) => void
  // The id of the chosen stop.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  // Minutes after midnight, so 9:30 is 570.
  startsAt: number
  readTravelMinutes?: ReadTravelMinutes
  formatTime?: (minutes: number) => string
  words?: SomeWords<MapStopsOwnWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function useMapStops({
  children,
  stops,
  defaultStops = NO_STOPS,
  onStopsChange,
  value,
  defaultValue = null,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  startsAt,
  readTravelMinutes = readNoTravel,
  formatTime = formatClockTime,
  words: passedWords,
}: MapStopsProps) {
  const [givenStops, changeStops] = useOwnValue(
    stops,
    defaultStops,
    onStopsChange,
  )
  const [chosenId, choose] = useOwnValue(value, defaultValue, onValueChange)
  const [isOpen, changeOpen] = useOwnValue(open, defaultOpen, onOpenChange)
  const [carriedOrder, setCarriedOrder] = useState(NO_ORDER)
  const [height, setHeight] = useState(DEFAULT_HEIGHT)

  const words = useWords('mapStops', englishMapStopsWords, passedWords)
  const plannedStops = planStops({
    stops: orderStops(givenStops, carriedOrder),
    startsAt,
    readTravelMinutes,
  })

  const chosenStop = plannedStops.find(function isChosen(planned) {
    return planned.stop.id == chosenId
  })

  function chooseOrClear(id: string) {
    if (id == chosenId) {
      choose(null)
      return
    }

    choose(id)
  }

  function forgetOrder(isLifted: boolean) {
    if (isLifted == false) {
      setCarriedOrder(NO_ORDER)
    }
  }

  function rememberHeight(event: LayoutChangeEvent) {
    setHeight(event.nativeEvent.layout.height)
  }

  function renderMap() {
    if (typeof children != 'function') {
      return children
    }

    return children({
      stops: plannedStops,
      value: chosenStop?.stop.id ?? null,
      onValueChange: choose,
      coveredBottom: readCoveredBottom(height, isOpen),
    })
  }

  function findPlanned(id: string) {
    return plannedStops.find(function isWanted(planned) {
      return planned.stop.id == id
    })
  }

  return {
    words,
    formatTime,
    givenStops,
    plannedStops,
    chosenId,
    chosenStop,
    isOpen,
    height,
    map: renderMap(),
    moveWords: {
      moveDown: words.moveDown,
      moveUp: words.moveUp,
      describeMove: passedWords?.describeMove,
    },
    changeStops,
    changeOpen,
    setCarriedOrder,
    forgetOrder,
    chooseOrClear,
    rememberHeight,
    findPlanned,
  }
}

// While a row is carried, the times follow the order it is carried to.
export function useCarriedOrder(options: {
  orderedIds: readonly string[]
  place: number
  carried: boolean
  onCarry: (order: readonly string[]) => void
}) {
  const { orderedIds, place, carried, onCarry } = options

  const tellOrder = useEffectEvent(function tellOrder() {
    onCarry(orderedIds)
  })

  useEffect(
    function followCarriedRow() {
      if (carried && place >= 0) {
        tellOrder()
      }
    },
    [carried, place],
  )
}

interface StopButtonProps {
  label: string
  chosen: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function StopButton({
  label,
  chosen,
  onPress,
  style,
  children,
}: StopButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-selected={chosen}
      aria-pressed={chosen}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

export const DEFAULT_HEIGHT = 480
const NO_STOPS: readonly MapStop[] = []
const NO_ORDER: readonly string[] = []

function readNoTravel() {
  return 0
}
