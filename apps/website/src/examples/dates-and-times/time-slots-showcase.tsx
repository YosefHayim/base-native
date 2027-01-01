import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { TimeSlots } from 'touchmade/time-slots'

import copy from '@/copy/time-slots.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { lessonSlots } from './time-slots-example'

const FIRST_ZONE = 'Europe/Berlin'

export function TimeSlotsShowcase() {
  const [start, setStart] = useState<Date | null>(null)
  const [timeZone, setTimeZone] = useState(FIRST_ZONE)
  const [isBooked, setIsBooked] = useState(false)

  function writeStart(line: string) {
    if (start == null) {
      return ''
    }

    const moment = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })

    return line.replace('{time}', moment.format(start))
  }

  function book() {
    setIsBooked(true)
  }

  function change() {
    setIsBooked(false)
  }

  if (isBooked) {
    return (
      <ShowcaseSheet view="booked">
        <View style={styles.booked}>
          <Text style={styles.title}>{copy.showcaseBookedTitle}</Text>
          <Text style={styles.bookedLine}>
            {writeStart(copy.showcaseBookedLine)}
          </Text>
        </View>
        <Button
          entrance="none"
          label={copy.showcaseChange}
          onPress={change}
          size="lg"
          variant="outline"
        />
      </ShowcaseSheet>
    )
  }

  let buttonLabel = copy.showcaseChoose

  if (start != null) {
    buttonLabel = writeStart(copy.showcaseBook)
  }

  return (
    <ShowcaseSheet view="choosing">
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <TimeSlots
        clock={24}
        entrance="none"
        onTimeZoneChange={setTimeZone}
        onValueChange={setStart}
        slots={lessonSlots}
        timeZone={timeZone}
        timeZones={copy.timeZones}
        value={start}
      />

      <Button
        disabled={start == null}
        entrance="none"
        label={buttonLabel}
        onPress={book}
        size="lg"
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  booked: {
    gap: 6,
    paddingVertical: 24,
  },
  bookedLine: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
})
