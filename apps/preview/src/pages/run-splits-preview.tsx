import { RunSplits } from 'base-native/run-splits'

import copy from '@/copy/run-splits.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { HALF_MARATHON, LAKE_RUN, RIVER_RUN } from '@/pages/run-splits-run'

const METERS_PER_MILE = 1609.344

const MILE_LABELS = {
  unit: copy.milesUnit,
  bars: copy.miles,
  split: nameMile,
}

export function RunSplitsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.wholeNote} title={copy.wholeTitle}>
        <SampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <RunSplits defaultValue={5} points={RIVER_RUN} />
        </SampleCase>

        <SampleCase api={copy.longApi} name={copy.longName} span="half">
          <RunSplits points={HALF_MARATHON} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.unitNote} title={copy.unitTitle}>
        <SampleCase api={copy.milesApi} name={copy.milesName} span="half">
          <RunSplits
            labels={MILE_LABELS}
            metersPerSplit={METERS_PER_MILE}
            points={LAKE_RUN}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function nameMile(number: number) {
  return `${copy.mile} ${number}`
}
