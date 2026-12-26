import { JourneyLine } from 'base-native/journey-line'

import copy from '@/copy/journey-line.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function JourneyLinePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.compactNote} name={copy.compactName} span="half">
          <JourneyLine layout="horizontal" now={780} stops={copy.parcelStops} />
        </SampleCase>

        <SampleCase api={copy.lateNote} name={copy.lateName} span="half">
          <JourneyLine now={780} stops={copy.parcelStops} />
        </SampleCase>

        <SampleCase api={copy.onTimeNote} name={copy.onTimeName} span="half">
          <JourneyLine now={1104} stops={copy.rideStops} />
        </SampleCase>

        <SampleCase api={copy.arrivedNote} name={copy.arrivedName} span="half">
          <JourneyLine layout="horizontal" now={1130} stops={copy.rideStops} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
