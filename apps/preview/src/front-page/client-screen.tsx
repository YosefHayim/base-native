import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { ChipGroup } from 'touchmade/chip-group'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'

import { findService, type SalonVisit, writeTime, writeWeekday } from './salon'
import copy from './salon-words.json'

const serviceChips = copy.services.map(function createChip(service) {
  return { value: service.id, label: service.name }
})

interface ClientScreenProps {
  visit: SalonVisit
  onVisitChange: (visit: SalonVisit) => void
  // The time slots, or the empty room that they move into.
  children: ReactNode
}

export function ClientScreen({
  visit,
  onVisitChange,
  children,
}: ClientScreenProps) {
  const { serviceId, isBooked } = visit
  const service = findService(serviceId)

  function chooseService(nextServiceId: string) {
    onVisitChange({ ...visit, serviceId: nextServiceId, isBooked: false })
  }

  return (
    <View style={looks.screen}>
      <View style={looks.heading}>
        <View>
          <Text style={looks.salon}>{copy.salon}</Text>
          <Text style={looks.line}>{copy.stylistLine}</Text>
        </View>
        <Avatar entrance="none" name={copy.stylist} size="lg" />
      </View>

      <ChipGroup
        chips={serviceChips}
        entrance="none"
        label={copy.service}
        showLabel={false}
        type="single"
        value={serviceId}
        onValueChange={chooseService}
      />

      <View style={looks.slots}>{children}</View>

      <View style={looks.ending}>
        <View style={looks.price}>
          <Text style={looks.serviceName}>{service.name}</Text>
          <Text style={looks.serviceName}>{service.price}</Text>
        </View>

        {isBooked == false && (
          <Button
            disabled={visit.start == null}
            entrance="none"
            label={writeButtonLabel(copy.bookTime, visit.start)}
            onPress={function bookVisit() {
              onVisitChange({ ...visit, isBooked: true })
            }}
            size="lg"
          />
        )}

        {isBooked && (
          <Button
            entrance="none"
            label={writeButtonLabel(copy.booked, visit.start)}
            onPress={function cancelVisit() {
              onVisitChange({ ...visit, isBooked: false })
            }}
            size="lg"
            variant="secondary"
          />
        )}
      </View>
    </View>
  )
}

function writeButtonLabel(words: string, start: Date | null) {
  if (start == null) {
    return copy.chooseTime
  }

  return words.replace('{time}', `${writeWeekday(start)} ${writeTime(start)}`)
}

// Where the time slots stand on the screen, so they can move there from
// outside the phone.
export const SCREEN_SIDE = 19
export const SLOTS_TOP = 148

const SLOTS_HEIGHT = 420

const looks = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: SCREEN_SIDE,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: design.background,
  },
  heading: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  salon: {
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
  slots: {
    position: 'absolute',
    top: SLOTS_TOP,
    start: SCREEN_SIDE,
    end: SCREEN_SIDE,
    height: SLOTS_HEIGHT,
  },
  ending: {
    gap: 14,
    marginTop: 'auto',
  },
  price: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  serviceName: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '500',
  },
})
