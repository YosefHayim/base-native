import { DirectionProvider } from 'base-native/direction'
import { RadioTuner } from 'base-native/radio-tuner'

import copy from '@/copy/radio-tuner.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function RadioTunerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.roastApi} name={copy.roastName} span="half">
          <RadioTuner
            defaultValue="medium"
            label={copy.roastLabel}
            max={250}
            min={195}
            options={copy.roasts}
            unitLabel={copy.roastUnit}
          />
        </SampleCase>

        <SampleCase api={copy.rentApi} name={copy.rentName} span="half">
          <RadioTuner
            defaultValue={1250}
            label={copy.rentLabel}
            max={2400}
            min={400}
            step={10}
            unitLabel={copy.rentUnit}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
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
        </SampleCase>

        <SampleCase api={copy.offApi} name={copy.offName} span="half">
          <RadioTuner
            defaultValue="full"
            disabled
            label={copy.roastLabel}
            max={250}
            min={195}
            options={copy.roasts}
            unitLabel={copy.roastUnit}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
