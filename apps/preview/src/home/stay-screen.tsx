import { StyleSheet, Text, View } from 'react-native'
import { Avatar, AvatarFallback } from 'touchmade/avatar'
import { Badge } from 'touchmade/badge'
import { Button } from 'touchmade/button'
import { Calendar } from 'touchmade/calendar'
import { design } from 'touchmade/design'
import { Switch } from 'touchmade/switch'
import { docsColors } from '@/docs/theme/docs-colors'
import copy from '../copy/home.json'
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
    <View style={styles.screen}>
      <View style={styles.heading}>
        <Avatar entrance="none" size="lg">
          <AvatarFallback>{copy.stayInitials}</AvatarFallback>
        </Avatar>

        <View style={styles.names}>
          <Text numberOfLines={1} style={styles.name}>
            {copy.stayName}
          </Text>
          <Text style={styles.quiet}>{copy.stayPlace}</Text>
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
        style={styles.calendar}
        value={stay.dates}
        onValueChange={handleDatesChange}
      />

      <View style={styles.line}>
        <View>
          <Text style={styles.label}>{copy.pickup}</Text>
          <Text style={styles.quiet}>{copy.pickupPrice}</Text>
        </View>

        <Switch
          entrance="none"
          label={copy.pickup}
          checked={stay.hasPickup}
          onCheckedChange={handlePickupChange}
        />
      </View>

      <View style={styles.line}>
        {nightCount == 0 && (
          <Text style={styles.quiet}>{copy.chooseCheckOut}</Text>
        )}
        {nightCount > 0 && (
          <Text style={styles.quiet}>{writeNightCount(nightCount)}</Text>
        )}
        {nightCount > 0 && <Text style={styles.price}>{`€${price}`}</Text>}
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

const styles = StyleSheet.create({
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
