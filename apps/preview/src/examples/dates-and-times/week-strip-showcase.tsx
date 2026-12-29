import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button, type ButtonVariant } from 'touchmade/button'
import { design } from 'touchmade/design'
import { WeekStrip } from 'touchmade/week-strip'

import copy from '@/copy/week-strip.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

type StudioClass = (typeof copy.showcaseClasses)[number]

const firstShownDay = new Date(2027, 2, 9)

export function WeekStripShowcase() {
  const [day, setDay] = useState(firstShownDay)
  const [bookedIds, setBookedIds] = useState<string[]>([])

  const classDates = copy.showcaseClasses.map(readClassDate)
  const marks = [...new Set(classDates)].map(function toMark(classDate) {
    const count = classDates.filter(function isSameDate(other) {
      return other == classDate
    }).length

    return { date: new Date(`${classDate}T00:00`), count }
  })
  const dayClasses = copy.showcaseClasses.filter(function isOnDay(studioClass) {
    const classDay = new Date(`${studioClass.date}T00:00`)

    return classDay.toDateString() == day.toDateString()
  })

  function toggleBooking(classId: string) {
    if (bookedIds.includes(classId)) {
      setBookedIds(
        bookedIds.filter(function isOtherClass(bookedId) {
          return bookedId != classId
        }),
      )
      return
    }

    setBookedIds([...bookedIds, classId])
  }

  function showClass(studioClass: StudioClass) {
    const isBooked = bookedIds.includes(studioClass.id)
    let buttonLabel = copy.showcaseBook
    let buttonVariant: ButtonVariant = 'outline'

    if (isBooked) {
      buttonLabel = copy.showcaseBooked
      buttonVariant = 'primary'
    }

    return (
      <View key={studioClass.id} style={looks.row}>
        <Text style={looks.time}>{studioClass.time}</Text>

        <View style={looks.about}>
          <Text style={looks.name}>{studioClass.name}</Text>
          <Text style={looks.teacher}>{studioClass.teacher}</Text>
        </View>

        <Button
          entrance="none"
          label={buttonLabel}
          onPress={function book() {
            toggleBooking(studioClass.id)
          }}
          size="sm"
          variant={buttonVariant}
        />
      </View>
    )
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <WeekStrip
        formatMarks={formatClasses}
        locale="en-GB"
        marks={marks}
        onValueChange={setDay}
        value={day}
      />

      <View style={looks.list}>
        {dayClasses.map(showClass)}

        {dayClasses.length == 0 && (
          <Text style={looks.rest}>{copy.showcaseRest}</Text>
        )}
      </View>
    </ShowcaseSheet>
  )
}

function readClassDate(studioClass: StudioClass) {
  return studioClass.date
}

function formatClasses(count: number) {
  if (count == 1) {
    return `1 ${copy.showcaseMark}`
  }

  return `${count} ${copy.showcaseMarks}`
}

const looks = StyleSheet.create({
  title: {
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
    paddingStart: 6,
  },
  list: {
    minHeight: 120,
  },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 6,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  time: {
    width: 44,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  about: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  teacher: {
    color: design.mutedForeground,
    fontSize: 12,
  },
  rest: {
    color: design.mutedForeground,
    fontSize: 14,
    paddingVertical: 50,
    textAlign: 'center',
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
})
