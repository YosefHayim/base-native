import { StyleSheet, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { DayAgenda } from 'touchmade/day-agenda'
import { design } from 'touchmade/design'
import { Entrance } from 'touchmade/entrance'
import { Text } from 'touchmade/text'

import {
  findService,
  listDiaryEvents,
  type SalonVisit,
  writeDate,
  writeTime,
} from './salon'
import copy from './salon-words.json'

const FIRST_HOUR = 10
const LAST_HOUR = 19

// The diary that the owner of the salon looks at all day.
export function OwnerScreen({ visit }: { visit: SalonVisit }) {
  const { start, serviceId, isBooked } = visit
  const events = listDiaryEvents(visit)
  const visitCount = copy.visitCount.replace('{count}', String(events.length))

  if (start == null) {
    return null
  }

  return (
    <View style={looks.screen}>
      <View style={looks.heading}>
        <Text style={looks.date}>{writeDate(start)}</Text>
        <Text style={looks.line}>{visitCount}</Text>
      </View>

      <DayAgenda
        events={events}
        fromHour={FIRST_HOUR}
        size="sm"
        toHour={LAST_HOUR}
      />

      {isBooked && (
        <Entrance preset="rise" style={looks.newBooking}>
          <Avatar entrance="none" name={copy.client} size="lg" />
          <View>
            <Text style={looks.newBookingTitle}>
              {copy.newBooking
                .replace('{client}', copy.client)
                .replace('{time}', writeTime(start))}
            </Text>
            <Text style={looks.line}>
              {copy.newBookingLine.replace(
                '{service}',
                findService(serviceId).name,
              )}
            </Text>
          </View>
        </Entrance>
      )}
    </View>
  )
}

const looks = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
    paddingHorizontal: 19,
    paddingTop: 12,
    backgroundColor: design.background,
  },
  heading: {
    height: 62,
    marginBottom: 14,
  },
  date: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
    lineHeight: 30,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 16,
    lineHeight: 22,
  },
  newBooking: {
    position: 'absolute',
    bottom: 14,
    start: 19,
    end: 19,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: design.card,
  },
  newBookingTitle: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 23,
  },
})
