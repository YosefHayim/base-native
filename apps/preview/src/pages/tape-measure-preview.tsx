import { TapeMeasure } from 'base-native/tape-measure'

import copy from '@/copy/tape-measure.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TapeMeasurePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.weightApi} name={copy.weightName} span="half">
          <TapeMeasure
            defaultValue={4.5}
            label={copy.weightLabel}
            max={30}
            step={0.5}
            unitLabel={copy.weightUnit}
          />
        </SampleCase>

        <SampleCase api={copy.uprightApi} name={copy.uprightName} span="half">
          <TapeMeasure
            defaultValue={64}
            label={copy.uprightLabel}
            layout="vertical"
            unitLabel={copy.centimetres}
          />
        </SampleCase>

        <SampleCase api={copy.offApi} name={copy.offName} span="half">
          <TapeMeasure
            defaultValue={80}
            disabled
            label={copy.offLabel}
            unitLabel={copy.centimetres}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
