import copy from '@/copy/color-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import {
  CalendarColor,
  LampColor,
  MarkerColor,
} from '@/pages/color-picker-uses'

export function ColorPickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.usesNote} title={copy.usesTitle}>
        <SampleCase api={copy.calendarApi} name={copy.calendarName} span="half">
          <CalendarColor />
        </SampleCase>

        <SampleCase api={copy.markerApi} name={copy.markerName} span="half">
          <MarkerColor />
        </SampleCase>

        <SampleCase api={copy.lampApi} name={copy.lampName} span="full">
          <LampColor />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
