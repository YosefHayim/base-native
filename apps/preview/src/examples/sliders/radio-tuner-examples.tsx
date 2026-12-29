import { DirectionProvider } from 'touchmade/direction'
import { RadioTuner } from 'touchmade/radio-tuner'

import copy from '@/copy/radio-tuner.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function RadioTunerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.roastApi} name={copy.roastName} span="half">
          <RadioTuner
            defaultValue="medium"
            label={copy.roastLabel}
            max={250}
            min={195}
            options={copy.roasts}
            unitLabel={copy.roastUnit}
          />
        </ExampleCase>

        <ExampleCase api={copy.rentApi} name={copy.rentName} span="half">
          <RadioTuner
            defaultValue={1250}
            label={copy.rentLabel}
            max={2400}
            min={400}
            step={10}
            unitLabel={copy.rentUnit}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <RadioTuner
              defaultValue="night"
              label={copy.hebrewLabel}
              max={100}
              min={86}
              options={copy.hebrewStations}
              step={0.1}
            />
          </DirectionProvider>
        </ExampleCase>

        <ExampleCase api={copy.offApi} name={copy.offName} span="half">
          <RadioTuner
            defaultValue="full"
            disabled
            label={copy.roastLabel}
            max={250}
            min={195}
            options={copy.roasts}
            unitLabel={copy.roastUnit}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
