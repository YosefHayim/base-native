import { GradientPicker } from 'base-native/gradient-picker'
import copy from '@/copy/gradient-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function GradientPickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.linearApi} name={copy.linear} span="half">
          <GradientPicker copy={copy} entrance="none" startingKind="linear" />
        </SampleCase>

        <SampleCase api={copy.radialApi} name={copy.radial} span="half">
          <GradientPicker copy={copy} entrance="none" startingKind="radial" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
