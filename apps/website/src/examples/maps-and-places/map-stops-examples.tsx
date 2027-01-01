import { MapStops } from 'touchmade/map-stops'

import copy from '@/copy/map-stops.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  readWalkingMinutes,
  renderTown,
} from '@/examples/maps-and-places/map-stops-town'

const HALF_PAST_NINE = 570
const HALF_PAST_TWELVE = 750
const NOON = 720

export function MapStopsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sheetNote} title={copy.sheetTitle}>
        <ExampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <MapStops
            defaultStops={copy.stops}
            defaultValue="museum"
            readTravelMinutes={readWalkingMinutes}
            startsAt={HALF_PAST_NINE}
          >
            {renderTown}
          </MapStops>
        </ExampleCase>

        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <MapStops
            defaultOpen
            defaultStops={copy.stops}
            readTravelMinutes={readWalkingMinutes}
            startsAt={HALF_PAST_NINE}
          >
            {renderTown}
          </MapStops>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.hourApi} name={copy.hourName} span="half">
          <MapStops
            defaultStops={AFTERNOON_STOPS}
            defaultValue="garden"
            formatTime={formatHalfDayTime}
            readTravelMinutes={readWalkingMinutes}
            startsAt={HALF_PAST_TWELVE}
          >
            {renderTown}
          </MapStops>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const AFTERNOON_STOPS = copy.stops.filter(function isOpenLate(stop) {
  return stop.closes == null
})

function formatHalfDayTime(minutes: number): string {
  const wholeMinutes = Math.round(minutes)
  const hour = Math.floor(wholeMinutes / 60) % 12
  const restMinutes = String(wholeMinutes % 60).padStart(2, '0')

  let shownHour = hour
  let half = 'AM'

  if (hour == 0) {
    shownHour = 12
  }

  if (wholeMinutes >= NOON) {
    half = 'PM'
  }

  return `${shownHour}:${restMinutes} ${half}`
}
