import { type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { ReorderList } from '../lists-and-tables/reorder-list'
import type { ReorderMove } from '../lists-and-tables/reorder-list-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { formatClockTime } from './journey-line-route'
import { MapStopPin } from './map-stops-pin'
import { MapStopsSheet, readCoveredBottom } from './map-stops-sheet'
import {
  formatDuration,
  type MapStop,
  measureTotalMinutes,
  orderStops,
  type PlannedStop,
  planStops,
  type ReadTravelMinutes,
} from './map-stops-times'
import { englishMapStopsWords, type MapStopsWords } from './map-stops-words'

export type { MapStop, PlannedStop } from './map-stops-times'
export { MapStopPin }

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

interface MapStopsProps {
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

export function MapStops({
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
  words: ownWords,
  disabled = false,
  style,
  entrance,
}: MapStopsProps) {
  const looks = useLooks(describeLooks)
  const [storedStops, setStoredStops] = useState(defaultStops)
  const [storedValue, setStoredValue] = useState(defaultValue)
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const [carriedOrder, setCarriedOrder] = useState(NO_ORDER)
  const [height, setHeight] = useState(DEFAULT_HEIGHT)

  const words = useWords('mapStops', englishMapStopsWords, ownWords)
  const givenStops = stops ?? storedStops
  const isOpen = open ?? storedOpen
  const plannedStops = planStops({
    stops: orderStops(givenStops, carriedOrder),
    startsAt,
    readTravelMinutes,
  })

  let chosenId = storedValue

  if (value !== undefined) {
    chosenId = value
  }

  const chosenStop = plannedStops.find(function isChosen(planned) {
    return planned.stop.id == chosenId
  })

  function changeStops(nextStops: MapStop[]) {
    setStoredStops(nextStops)
    onStopsChange?.(nextStops)
  }

  function choose(id: string | null) {
    setStoredValue(id)
    onValueChange?.(id)
  }

  function chooseOrClear(id: string) {
    if (id == chosenId) {
      choose(null)
      return
    }

    choose(id)
  }

  function changeOpen(nextOpen: boolean) {
    setStoredOpen(nextOpen)
    onOpenChange?.(nextOpen)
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

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View onLayout={rememberHeight} style={looks.view}>
        <View style={looks.map}>{renderMap()}</View>

        <MapStopsSheet
          header={
            <SheetWords
              chosenStop={chosenStop}
              formatTime={formatTime}
              isOpen={isOpen}
              plannedStops={plannedStops}
              words={words}
            />
          }
          height={height}
          hideLabel={words.hideList}
          onOpenChange={changeOpen}
          open={isOpen}
          renderList={renderList}
          showLabel={words.showList}
        />
      </View>
    </Entrance>
  )

  function renderList(maxHeight: number) {
    return (
      <ReorderList
        disabled={disabled}
        entrance="none"
        items={givenStops}
        label={words.list}
        maxHeight={maxHeight}
        words={{
          moveDown: words.moveDown,
          moveUp: words.moveUp,
          describeMove: ownWords?.describeMove,
        }}
        onItemsChange={changeStops}
        onLiftedChange={forgetOrder}
        renderItem={function renderStop(stop, place) {
          return (
            <StopRow
              carried={place.lifted}
              chosen={stop.id == chosenId}
              formatTime={formatTime}
              onCarry={setCarriedOrder}
              onPress={chooseOrClear}
              order={place.items}
              planned={findPlanned(stop.id)}
              words={words}
            />
          )
        }}
      />
    )
  }

  function findPlanned(id: string) {
    return plannedStops.find(function isWanted(planned) {
      return planned.stop.id == id
    })
  }
}

interface SheetWordsProps {
  plannedStops: readonly PlannedStop[]
  chosenStop: PlannedStop | undefined
  isOpen: boolean
  formatTime: (minutes: number) => string
  words: MapStopsWords
}

// Closed, the sheet tells about the chosen stop. Open, about the whole way.
function SheetWords({
  plannedStops,
  chosenStop,
  isOpen,
  formatTime,
  words,
}: SheetWordsProps) {
  const looks = useLooks(describeLooks)

  if (chosenStop != null && isOpen == false) {
    return (
      <View style={looks.words}>
        <MapStopPin chosen number={chosenStop.position} />

        <View style={looks.lines}>
          <Text numberOfLines={2} style={looks.name}>
            {chosenStop.stop.label}
          </Text>
          <StopLine
            formatTime={formatTime}
            planned={chosenStop}
            words={words}
          />
        </View>
      </View>
    )
  }

  const lateStops = plannedStops.filter(function isLate(planned) {
    return planned.isTooLate
  })
  const lastStop = plannedStops.at(-1)
  const totalMinutes = measureTotalMinutes(plannedStops)
  const duration = formatDuration(totalMinutes, words)

  return (
    <View style={looks.words}>
      <View style={looks.lines}>
        <Text numberOfLines={1} style={looks.title}>
          {words.count(plannedStops.length)}
        </Text>

        {lateStops.length > 0 && (
          <Text numberOfLines={1} style={[looks.line, looks.lateLine]}>
            {words.tooLate(lateStops.length)}
          </Text>
        )}

        {lateStops.length == 0 && lastStop != null && (
          <Text numberOfLines={1} style={looks.line}>
            {words.ends(formatTime(lastStop.leaves))}
          </Text>
        )}
      </View>

      <Text style={looks.bigTime}>{duration}</Text>
    </View>
  )
}

interface StopRowProps {
  planned: PlannedStop | undefined
  order: readonly MapStop[]
  carried: boolean
  chosen: boolean
  onCarry: (order: readonly string[]) => void
  onPress: (id: string) => void
  formatTime: (minutes: number) => string
  words: MapStopsWords
}

function StopRow({
  planned,
  order,
  carried,
  chosen,
  onCarry,
  onPress,
  formatTime,
  words,
}: StopRowProps) {
  const looks = useLooks(describeLooks)
  const orderedIds = order.map(function readId(stop) {
    return stop.id
  })
  const place = orderedIds.indexOf(planned?.stop.id ?? '')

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

  if (planned == null) {
    return null
  }

  const { stop, position, arrives } = planned
  const time = formatTime(arrives)

  function press() {
    onPress(stop.id)
  }

  return (
    <Pressable
      accessibilityLabel={`${position}, ${stop.label}, ${time}`}
      accessibilityRole="button"
      accessibilityState={{ selected: chosen }}
      aria-pressed={chosen}
      onPress={press}
      style={looks.words}
    >
      <MapStopPin chosen={chosen} number={position} />

      <View style={looks.lines}>
        <Text style={looks.name}>{stop.label}</Text>
        <StopLine formatTime={formatTime} planned={planned} words={words} />
      </View>
    </Pressable>
  )
}

interface StopLineProps {
  planned: PlannedStop
  formatTime: (minutes: number) => string
  words: MapStopsWords
}

// A row has room for one thing beside its time: the most pressing one.
function describeDetail(
  { stop, travelMinutes, isTooLate }: PlannedStop,
  formatTime: (minutes: number) => string,
  words: MapStopsWords,
): string | undefined {
  if (isTooLate && stop.closes != null) {
    return words.closes(formatTime(stop.closes))
  }

  if (travelMinutes > 0) {
    const travelDuration = formatDuration(travelMinutes, words)

    return words.away(travelDuration)
  }

  return stop.description
}

function StopLine({ planned, formatTime, words }: StopLineProps) {
  const looks = useLooks(describeLooks)
  const isLate = planned.isTooLate
  const detail = describeDetail(planned, formatTime, words)

  return (
    <View style={looks.timeAndDetail}>
      <Text style={[looks.line, looks.time, isLate && looks.lateLine]}>
        {formatTime(planned.arrives)}
      </Text>

      {detail != null && (
        <Text style={[looks.line, isLate && looks.lateLine]}>{detail}</Text>
      )}
    </View>
  )
}

const DEFAULT_HEIGHT = 480
const NO_STOPS: readonly MapStop[] = []
const NO_ORDER: readonly string[] = []

function readNoTravel() {
  return 0
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      height: DEFAULT_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    view: {
      flex: 1,
    },
    map: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    words: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    lines: {
      flex: 1,
      alignItems: 'flex-start',
      minWidth: 0,
      gap: 2,
    },
    // On a narrow phone the words go under the time instead of being cut.
    timeAndDetail: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 6,
    },
    title: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    name: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 18,
      fontWeight: '500',
      letterSpacing: -0.1,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    lateLine: {
      color: design.destructiveInk,
      fontWeight: '500',
    },
    bigTime: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.3,
      fontVariant: ['tabular-nums'],
    },
    time: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
