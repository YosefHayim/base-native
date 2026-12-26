import { Avatar, AvatarFallback } from 'base-native/avatar'
import { Badge } from 'base-native/badge'
import { Button } from 'base-native/button'
import { Calendar } from 'base-native/calendar'
import { Switch } from 'base-native/switch'
import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '../copy/home.json'
import { docsColors } from '../docs/docs-colors'
import type { StayFileName } from './stay-files'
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
  markedFile: StayFileName | null
  onFileHover: (fileName: StayFileName) => void
}

interface FileMarkProps {
  fileName: StayFileName
  markedFile: StayFileName | null
  onFileHover: (fileName: StayFileName) => void
  children: ReactNode
}

export function StayScreen({
  stay,
  onStayChange,
  markedFile,
  onFileHover,
}: StayScreenProps) {
  const nightCount = countNights(stay.dates)
  const price = readStayPrice(nightCount, stay.hasPickup)
  const marking = { markedFile, onFileHover }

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
        <FileMark fileName="avatar.tsx" {...marking}>
          <Avatar entrance="none" size="lg">
            <AvatarFallback>{copy.stayInitials}</AvatarFallback>
          </Avatar>
        </FileMark>

        <View style={looks.names}>
          <Text numberOfLines={1} style={looks.name}>
            {copy.stayName}
          </Text>
          <Text style={looks.quiet}>{copy.stayPlace}</Text>
        </View>

        <FileMark fileName="badge.tsx" {...marking}>
          {stay.isBooked && <Badge entrance="none">{copy.booked}</Badge>}
          {stay.isBooked == false && (
            <Badge entrance="none" variant="outline">
              {copy.free}
            </Badge>
          )}
        </FileMark>
      </View>

      <FileMark fileName="calendar.tsx" {...marking}>
        <Calendar
          captionLayout="dropdown"
          entrance="none"
          mode="range"
          value={stay.dates}
          onValueChange={handleDatesChange}
        />
      </FileMark>

      <View style={looks.line}>
        <View>
          <Text style={looks.label}>{copy.pickup}</Text>
          <Text style={looks.quiet}>{copy.pickupPrice}</Text>
        </View>

        <FileMark fileName="switch.tsx" {...marking}>
          <Switch
            entrance="none"
            checked={stay.hasPickup}
            onCheckedChange={handlePickupChange}
          />
        </FileMark>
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

      <FileMark fileName="button.tsx" {...marking}>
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
      </FileMark>
    </View>
  )
}

function FileMark({
  fileName,
  markedFile,
  onFileHover,
  children,
}: FileMarkProps) {
  const isMarked = fileName == markedFile

  function handlePointerEnter() {
    onFileHover(fileName)
  }

  return (
    <View onPointerEnter={handlePointerEnter}>
      {children}
      {isMarked && <View pointerEvents="none" style={looks.mark} />}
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
    backgroundColor: theme.background,
    boxShadow: docsColors.sheetShadow,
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
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  quiet: {
    color: theme.mutedForeground,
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
    color: theme.foreground,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  mark: {
    position: 'absolute',
    top: -7,
    bottom: -7,
    start: -7,
    end: -7,
    borderWidth: 2,
    borderColor: docsColors.accent,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
})
