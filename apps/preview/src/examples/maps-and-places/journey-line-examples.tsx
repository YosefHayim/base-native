import { JourneyLine } from 'touchmade/journey-line'

import copy from '@/copy/journey-line.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function JourneyLineExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.compactNote} name={copy.compactName} span="half">
          <JourneyLine layout="horizontal" now={780} stops={copy.parcelStops} />
        </ExampleCase>

        <ExampleCase api={copy.lateNote} name={copy.lateName} span="half">
          <JourneyLine now={780} stops={copy.parcelStops} />
        </ExampleCase>

        <ExampleCase api={copy.onTimeNote} name={copy.onTimeName} span="half">
          <JourneyLine now={1104} stops={copy.rideStops} />
        </ExampleCase>

        <ExampleCase api={copy.arrivedNote} name={copy.arrivedName} span="half">
          <JourneyLine layout="horizontal" now={1130} stops={copy.rideStops} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
