import { Avatar, AvatarFallback } from 'base-native/avatar'
import { Badge } from 'base-native/badge'
import { Button } from 'base-native/button'
import { Calendar } from 'base-native/calendar'
import { design } from 'base-native/design'
import { Switch } from 'base-native/switch'
import { StyleSheet, Text, View } from 'react-native'

import copy from '../copy/home.json'
import { docsColors } from '../docs/docs-colors'
import {
  countNights,
  readStayPrice,
  type StayDates,
  writeNightCount,
} from './stay-price'

export interface Stay {
  dates: StayDates
  hasPickup: boolean
  isBooked: boolean
}

interface StayScreenProps {
  stay: Stay
  onStayChange: (stay: Stay) => void
}

export function StayScreen({ stay, onStayChange }: StayScreenProps) {
  const nightCount = countNights(stay.dates)
  const price = readStayPrice(nightCount, stay.hasPickup)

  function handleDatesChange(dates: StayDates) {
    onStayChange({ ...stay, dates, isBooked: false })
  }

  function handlePickupChange(hasPickup: boolean) {
    onStayChange({ ...stay, hasPickup, isBooked: false })
  }

  function handleBook() {
    onStayChange({ ...stay, isBooked: true })
  }

  function handleCancel() {
    onStayChange({ ...stay, isBooked: false })
  }

  return (
    <View style={looks.screen}>
      <View style={looks.heading}>
        <Avatar entrance="none" size="lg">
          <AvatarFallback>{copy.stayInitials}</AvatarFallback>
        </Avatar>

        <View style={looks.names}>
          <Text numberOfLines={1} style={looks.name}>
            {copy.stayName}
          </Text>
          <Text style={looks.quiet}>{copy.stayPlace}</Text>
        </View>

        {stay.isBooked && <Badge entrance="none">{copy.booked}</Badge>}
        {stay.isBooked == false && (
          <Badge entrance="none" variant="outline">
            {copy.free}
          </Badge>
        )}
      </View>

      <Calendar
        captionLayout="dropdown"
        entrance="none"
        mode="range"
        style={looks.calendar}
        value={stay.dates}
        onValueChange={handleDatesChange}
      />

      <View style={looks.line}>
        <View>
          <Text style={looks.label}>{copy.pickup}</Text>
          <Text style={looks.quiet}>{copy.pickupPrice}</Text>
        </View>

        <Switch
          entrance="none"
          label={copy.pickup}
          checked={stay.hasPickup}
          onCheckedChange={handlePickupChange}
        />
      </View>

      <View style={looks.line}>
        {nightCount == 0 && (
          <Text style={looks.quiet}>{copy.chooseCheckOut}</Text>
        )}
        {nightCount > 0 && (
          <Text style={looks.quiet}>{writeNightCount(nightCount)}</Text>
        )}
        {nightCount > 0 && <Text style={looks.price}>{`€${price}`}</Text>}
      </View>

      {stay.isBooked && (
        <Button
          entrance="none"
          label={copy.cancel}
          size="lg"
          variant="outline"
          onPress={handleCancel}
        />
      )}
      {stay.isBooked == false && (
        <Button
          entrance="none"
          disabled={nightCount == 0}
          label={copy.book}
          size="lg"
          onPress={handleBook}
        />
      )}
    </View>
  )
}

const looks = StyleSheet.create({
  screen: {
    width: 316,
    gap: 14,
    padding: 32,
    paddingVertical: 28,
    borderRadius: 40,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  // In a roomy design it is wider than the space between the paddings.
  calendar: {
    alignSelf: 'center',
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  names: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  line: {
    minHeight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    color: design.foreground,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
