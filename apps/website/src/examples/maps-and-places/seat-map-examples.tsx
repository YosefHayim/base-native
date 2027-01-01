import { type Seat, SeatMap, type SeatRow } from 'touchmade/seat-map'

import copy from '@/copy/seat-map.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const SEAT_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

function buildCabinRow(rowName: string): SeatRow {
  const seats = SEAT_LETTERS.map(function buildSeat(letter): Seat {
    const id = `${rowName}${letter}`
    const isTaken = ['1B', '2E', '2F', '3C', '4A'].includes(id)
    let state: Seat['state'] = 'free'

    if (isTaken) {
      state = 'taken'
    }

    return { id, label: letter, state, aisleBefore: letter == 'D' }
  })

  return { id: rowName, label: rowName, seats }
}

const cabin = ['1', '2', '3', '4'].map(buildCabinRow)

export function SeatMapExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.aloneNote} title={copy.aloneTitle}>
        <ExampleCase api={copy.aloneApi} name={copy.aloneName} span="half">
          <SeatMap
            layout="straight"
            max={2}
            rows={cabin}
            words={{ stage: copy.aloneFront }}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.togetherNote} title={copy.togetherTitle}>
        <ExampleCase
          api={copy.togetherApi}
          name={copy.togetherName}
          span="half"
        >
          <SeatMap rows={cabin} together={3} />
        </ExampleCase>
        <ExampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <SeatMap disabled={true} rows={cabin} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
