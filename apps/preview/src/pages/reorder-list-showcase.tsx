import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { ReorderList, type ReorderPlace } from 'base-native/reorder-list'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/reorder-list.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type Stop = (typeof copy.showcaseStops)[number]

interface StopRowProps {
  stop: Stop
  arrival: number
}

export function ReorderListShowcase() {
  const [stops, setStops] = useState(copy.showcaseStops)

  const lateStops = stops.filter(function isLate(stop) {
    return isArrivalLate(stop, findArrival(stops, stop.id))
  })

  function startAgain() {
    setStops(copy.showcaseStops)
  }

  function drawStop(stop: Stop, place: ReorderPlace<Stop>) {
    return <StopRow arrival={findArrival(place.items, stop.id)} stop={stop} />
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={[looks.line, lateStops.length > 0 && looks.late]}>
          {describeLateStops(lateStops.length)}
        </Text>
      </View>

      <ReorderList
        items={stops}
        label={copy.showcaseListLabel}
        onItemsChange={setStops}
        renderItem={drawStop}
      />

      <Button
        disabled={stops == copy.showcaseStops}
        entrance="none"
        label={copy.showcaseAgain}
        onPress={startAgain}
        size="sm"
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function StopRow({ stop, arrival }: StopRowProps) {
  const isLate = isArrivalLate(stop, arrival)

  return (
    <View style={looks.stop}>
      <Text style={looks.time}>{formatTime(arrival)}</Text>

      <View style={looks.stopWords}>
        <Text numberOfLines={1} style={looks.name}>
          {stop.label}
        </Text>
        <Text numberOfLines={1} style={[looks.line, isLate && looks.late]}>
          {describeDue(stop, isLate)}
        </Text>
      </View>
    </View>
  )
}

function findArrival(stops: readonly Stop[], id: string): number {
  let clock = readMinutes(copy.showcaseStart)

  for (const stop of stops) {
    const arrival = clock + stop.driveMinutes

    if (stop.id == id) {
      return arrival
    }

    clock = arrival + stop.stayMinutes
  }

  return clock
}

function isArrivalLate(stop: Stop, arrival: number): boolean {
  if (stop.dueAt == '') {
    return false
  }

  return arrival > readMinutes(stop.dueAt)
}

function describeDue(stop: Stop, isLate: boolean): string {
  if (stop.dueAt == '') {
    return copy.showcaseLoadNote
  }

  if (isLate) {
    return `${copy.showcaseLate} ${stop.dueAt}`
  }

  return `${copy.showcaseDue} ${stop.dueAt}`
}

function describeLateStops(lateCount: number): string {
  if (lateCount == 0) {
    return copy.showcaseOnTime
  }

  if (lateCount == 1) {
    return copy.showcaseOneLate
  }

  return `${lateCount} ${copy.showcaseManyLate}`
}

function readMinutes(time: string): number {
  const [hours, minutes] = time.split(':')

  return Number(hours) * 60 + Number(minutes)
}

function formatTime(totalMinutes: number): string {
  const hours = String(Math.floor(totalMinutes / 60))
  const minutes = String(totalMinutes % 60)

  return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  late: {
    color: design.destructive,
  },
  stop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  time: {
    minWidth: 46,
    color: design.foreground,
    fontSize: 17,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  stopWords: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: -0.2,
    lineHeight: 20,
  },
})
