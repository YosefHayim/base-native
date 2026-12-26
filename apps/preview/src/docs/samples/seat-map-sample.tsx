import type { SeatRow } from 'base-native/seat-map'
import { SeatMap } from 'base-native/seat-map'

const rows: SeatRow[] = ['A', 'B', 'C'].map(function buildRow(rowName) {
  const seats = ['1', '2', '3', '4', '5'].map(function buildSeat(label) {
    const id = `${rowName}${label}`
    const isTaken = ['A2', 'B5', 'C1'].includes(id)

    if (isTaken) {
      return { id, label, state: 'taken' as const }
    }

    return { id, label, state: 'free' as const }
  })

  return { id: rowName, label: rowName, seats }
})

export function SeatMapSample() {
  return <SeatMap defaultValue={['B2', 'B3']} rows={rows} style={width} />
}

const width = { width: 200 }
