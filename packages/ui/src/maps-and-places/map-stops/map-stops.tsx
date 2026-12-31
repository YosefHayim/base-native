import { StyleSheet, View } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { ReorderList } from '../lists-and-tables/reorder-list'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  DEFAULT_HEIGHT,
  type MapStopsProps,
  StopButton,
  useCarriedOrder,
  useMapStops,
} from './map-stops-parts'
import { MapStopPin } from './map-stops-pin'
import { MapStopsSheet } from './map-stops-sheet'
import {
  formatDuration,
  type MapStop,
  measureTotalMinutes,
  type PlannedStop,
} from './map-stops-times'
import type { MapStopsWords } from './map-stops-words'

export type { MapStopsView } from './map-stops-parts'
export type { MapStop, PlannedStop } from './map-stops-times'
export { MapStopPin }

export function MapStops(settings: MapStopsProps) {
  const { disabled = false, style, entrance } = settings
  const route = useMapStops(settings)
  const styles = useStyles(createStyles)
  const { words, formatTime } = route

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View onLayout={route.rememberHeight} style={styles.view}>
        <View style={styles.map}>{route.map}</View>

        <MapStopsSheet
          header={
            <SheetWords
              chosenStop={route.chosenStop}
              formatTime={formatTime}
              isOpen={route.isOpen}
              plannedStops={route.plannedStops}
              words={words}
            />
          }
          height={route.height}
          hideLabel={words.hideList}
          onOpenChange={route.changeOpen}
          open={route.isOpen}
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
        items={route.givenStops}
        label={words.list}
        maxHeight={maxHeight}
        words={route.moveWords}
        onItemsChange={route.changeStops}
        onLiftedChange={route.forgetOrder}
        renderItem={function renderStop(stop, place) {
          return (
            <StopRow
              carried={place.lifted}
              chosen={stop.id == route.chosenId}
              formatTime={formatTime}
              onCarry={route.setCarriedOrder}
              onPress={route.chooseOrClear}
              order={place.items}
              planned={route.findPlanned(stop.id)}
              words={words}
            />
          )
        }}
      />
    )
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
  const styles = useStyles(createStyles)

  if (chosenStop != null && isOpen == false) {
    return (
      <View style={styles.words}>
        <MapStopPin chosen number={chosenStop.position} />

        <View style={styles.lines}>
          <Text numberOfLines={2} style={styles.name}>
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
    <View style={styles.words}>
      <View style={styles.lines}>
        <Text numberOfLines={1} style={styles.title}>
          {words.count(plannedStops.length)}
        </Text>

        {lateStops.length > 0 && (
          <Text numberOfLines={1} style={[styles.line, styles.lateLine]}>
            {words.tooLate(lateStops.length)}
          </Text>
        )}

        {lateStops.length == 0 && lastStop != null && (
          <Text numberOfLines={1} style={styles.line}>
            {words.ends(formatTime(lastStop.leaves))}
          </Text>
        )}
      </View>

      <Text style={styles.bigTime}>{duration}</Text>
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
  const styles = useStyles(createStyles)
  const orderedIds = order.map(function readId(stop) {
    return stop.id
  })
  const place = orderedIds.indexOf(planned?.stop.id ?? '')

  useCarriedOrder({ orderedIds, place, carried, onCarry })

  if (planned == null) {
    return null
  }

  const { stop, position, arrives } = planned
  const time = formatTime(arrives)

  function press() {
    onPress(stop.id)
  }

  return (
    <StopButton
      chosen={chosen}
      label={`${position}, ${stop.label}, ${time}`}
      onPress={press}
      style={styles.words}
    >
      <MapStopPin chosen={chosen} number={position} />

      <View style={styles.lines}>
        <Text style={styles.name}>{stop.label}</Text>
        <StopLine formatTime={formatTime} planned={planned} words={words} />
      </View>
    </StopButton>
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
  const styles = useStyles(createStyles)
  const isLate = planned.isTooLate
  const detail = describeDetail(planned, formatTime, words)

  return (
    <View style={styles.timeAndDetail}>
      <Text style={[styles.line, styles.time, isLate && styles.lateLine]}>
        {formatTime(planned.arrives)}
      </Text>

      {detail != null && (
        <Text style={[styles.line, isLate && styles.lateLine]}>{detail}</Text>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
