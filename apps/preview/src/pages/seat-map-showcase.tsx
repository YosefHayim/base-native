import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type Seat, SeatMap, type SeatRow } from 'touchmade/seat-map'

import copy from '@/copy/seat-map.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

// In the plan: a dot is free, x taken, l legroom, w wheelchair, | an aisle.
function readRow(marks: string, rowName: string): SeatRow {
  const seats: Seat[] = []

  for (const [blockIndex, block] of marks.split('|').entries()) {
    for (const [markIndex, mark] of block.split('').entries()) {
      const label = `${seats.length + 1}`
      const seat: Seat = {
        id: `${rowName}${label}`,
        label,
        state: 'free',
        price: copy.showcasePrice,
        aisleBefore: blockIndex > 0 && markIndex == 0,
      }

      if (mark == 'x') {
        seat.state = 'taken'
      }

      if (mark == 'l') {
        seat.kind = 'legroom'
      }

      if (mark == 'w') {
        seat.kind = 'wheelchair'
      }

      seats.push(seat)
    }
  }

  return { id: rowName, label: rowName, seats }
}

const hall = copy.showcasePlan.map(function readHallRow(marks, rowIndex) {
  return readRow(marks, copy.showcaseRows.charAt(rowIndex))
})

function formatEuros(price: number) {
  return `${copy.showcaseCurrency}${price.toFixed(2)}`
}

function joinSeats(seatIds: readonly string[]) {
  return seatIds.join(` ${copy.showcaseAnd} `)
}

export function SeatMapShowcase() {
  const [seatIds, setSeatIds] = useState<string[]>(copy.showcaseChosen)
  const [bookedIds, setBookedIds] = useState<string[]>([])

  const total = formatEuros(seatIds.length * copy.showcasePrice)
  const hasChosen = seatIds.length > 0
  let buttonLabel = copy.showcaseEmpty

  if (hasChosen) {
    buttonLabel = `${copy.showcaseBook} ${joinSeats(seatIds)}`
  }

  const rows = hall.map(function markBooked(row) {
    const seats = row.seats.map(function markSeat(seat): Seat {
      if (bookedIds.includes(seat.id)) {
        return { ...seat, state: 'taken' }
      }

      return seat
    })

    return { ...row, seats }
  })

  function book() {
    setBookedIds(seatIds)
    setSeatIds([])
  }

  function startAgain() {
    setBookedIds([])
    setSeatIds(copy.showcaseChosen)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <SeatMap
        formatPrice={formatEuros}
        onValueChange={setSeatIds}
        rows={rows}
        words={{ stage: copy.showcaseScreen }}
        together={2}
        value={seatIds}
      />

      {bookedIds.length == 0 && (
        <View style={looks.checkout}>
          <Text style={looks.total}>{total}</Text>
          <View style={looks.book}>
            <Button
              disabled={hasChosen == false}
              entrance="none"
              label={buttonLabel}
              onPress={book}
            />
          </View>
        </View>
      )}

      {bookedIds.length > 0 && (
        <View style={looks.checkout}>
          <Text style={looks.booked}>
            {`${copy.showcaseBooked} ${joinSeats(bookedIds)}`}
          </Text>
          <Button
            entrance="none"
            label={copy.showcaseAgain}
            onPress={startAgain}
            variant="outline"
          />
        </View>
      )}
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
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
  },
  checkout: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
  },
  total: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.6,
  },
  book: {
    flexGrow: 1,
    flexBasis: 146,
  },
  booked: {
    flex: 1,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
})
