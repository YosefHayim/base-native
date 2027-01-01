import { TapeMeasure } from 'touchmade/tape-measure'

import copy from '@/copy/tape-measure.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TapeMeasureExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.weightApi} name={copy.weightName} span="half">
          <TapeMeasure
            defaultValue={4.5}
            label={copy.weightLabel}
            max={30}
            step={0.5}
            unitLabel={copy.weightUnit}
          />
        </ExampleCase>

        <ExampleCase api={copy.uprightApi} name={copy.uprightName} span="half">
          <TapeMeasure
            defaultValue={64}
            label={copy.uprightLabel}
            layout="vertical"
            unitLabel={copy.centimetres}
          />
        </ExampleCase>

        <ExampleCase api={copy.offApi} name={copy.offName} span="half">
          <TapeMeasure
            defaultValue={80}
            disabled
            label={copy.offLabel}
            unitLabel={copy.centimetres}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
