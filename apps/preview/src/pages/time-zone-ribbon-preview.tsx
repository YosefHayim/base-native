import { TimeZoneRibbon } from 'base-native/time-zone-ribbon'

import copy from '@/copy/time-zone-ribbon.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TimeZoneRibbonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <TimeZoneRibbon />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
