import copy from '@/copy/color-picker.json'
import { ExampleBoard, ExampleCase, ExampleGroup } from '@/docs/example-case'
import {
  CalendarColor,
  LampColor,
  MarkerColor,
} from '@/pages/color-picker-uses'

export function ColorPickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.usesNote} title={copy.usesTitle}>
        <ExampleCase
          api={copy.calendarApi}
          name={copy.calendarName}
          span="half"
        >
          <CalendarColor />
        </ExampleCase>

        <ExampleCase api={copy.markerApi} name={copy.markerName} span="half">
          <MarkerColor />
        </ExampleCase>

        <ExampleCase api={copy.lampApi} name={copy.lampName} span="full">
          <LampColor />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
