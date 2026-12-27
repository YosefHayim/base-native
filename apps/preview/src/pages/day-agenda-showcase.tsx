import { Button } from 'base-native/button'
import { type AgendaEvent, DayAgenda } from 'base-native/day-agenda'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/day-agenda.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const LUNCH: AgendaEvent = {
  id: 'lunch',
  title: copy.showcaseBreak,
  from: 765,
  to: 795,
  variant: 'outline',
}

const SALON_DAY: AgendaEvent[] = [
  ...copy.showcaseEvents.map(function pickVariant(event): AgendaEvent {
    if (event.id == 'clara') {
      return { ...event, variant: 'primary' }
    }

    return event
  }),
  LUNCH,
]

const NOW = 632

export function DayAgendaShowcase() {
  const [days, setDays] = useState([SALON_DAY])
  const [line, setLine] = useState(copy.showcaseHint)

  const events = days[days.length - 1] ?? SALON_DAY
  const clients = events.filter(function isClient(event) {
    return event.id != LUNCH.id
  })

  function moveClient(changedEvent: AgendaEvent) {
    const nextEvents = events.map(function pickEvent(event) {
      if (event.id == changedEvent.id) {
        return changedEvent
      }

      return event
    })

    setDays([...days, nextEvents])
    setLine(
      `${changedEvent.title} ${copy.showcaseMoved} ${writeTimes(changedEvent)}`,
    )
  }

  function addWalkIn(minute: number) {
    const walkIn: AgendaEvent = {
      id: `walk-in-${days.length}`,
      title: copy.showcaseWalkIn,
      description: copy.showcaseWalkInNote,
      from: minute,
      to: minute + 30,
    }

    setDays([...days, [...events, walkIn]])
    setLine(`${walkIn.title}, ${writeTimes(walkIn)}`)
  }

  function showClient(event: AgendaEvent) {
    if (event.description == null) {
      setLine(`${event.title}, ${writeTimes(event)}`)
      return
    }

    setLine(`${event.title}: ${event.description}, ${writeTimes(event)}`)
  }

  function undo() {
    setDays(days.slice(0, -1))
    setLine(copy.showcaseHint)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>
          {`${clients.length} ${copy.showcaseClients} · ${writeBookedHours(clients)} ${copy.showcaseBooked}`}
        </Text>
      </View>

      <DayAgenda
        events={events}
        fromHour={9}
        labels={{ add: copy.showcaseAdd }}
        now={NOW}
        onEmptyPress={addWalkIn}
        onEventChange={moveClient}
        onEventPress={showClient}
        toHour={15}
      />

      <View style={looks.footer}>
        <Text style={[looks.line, looks.news]}>{line}</Text>

        {days.length > 1 && (
          <Button
            entrance="none"
            label={copy.showcaseUndo}
            onPress={undo}
            size="sm"
            variant="outline"
          />
        )}
      </View>
    </ShowcaseSheet>
  )
}

function writeTimes({ from, to }: AgendaEvent) {
  return `${writeTime(from)} – ${writeTime(to)}`
}

function writeTime(minute: number) {
  const minutes = String(minute % 60).padStart(2, '0')

  return `${Math.floor(minute / 60)}:${minutes}`
}

function writeBookedHours(clients: readonly AgendaEvent[]) {
  let bookedMinutes = 0

  for (const client of clients) {
    bookedMinutes += client.to - client.from
  }

  const hours = `${Math.floor(bookedMinutes / 60)} ${copy.showcaseHours}`
  const minutes = bookedMinutes % 60

  if (minutes == 0) {
    return hours
  }

  return `${hours} ${minutes}`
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
  footer: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  news: {
    flex: 1,
  },
})
