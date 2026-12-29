import { RunSplits } from 'touchmade/run-splits'

import copy from '@/copy/run-splits.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  HALF_MARATHON,
  LAKE_RUN,
  RIVER_RUN,
} from '@/examples/maps-and-places/run-splits-run'

const METERS_PER_MILE = 1609.344

const MILE_LABELS = {
  unit: copy.milesUnit,
  bars: copy.miles,
  split: nameMile,
}

export function RunSplitsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.wholeNote} title={copy.wholeTitle}>
        <ExampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <RunSplits defaultValue={5} points={RIVER_RUN} />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <RunSplits points={HALF_MARATHON} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.unitNote} title={copy.unitTitle}>
        <ExampleCase api={copy.milesApi} name={copy.milesName} span="half">
          <RunSplits
            labels={MILE_LABELS}
            metersPerSplit={METERS_PER_MILE}
            points={LAKE_RUN}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function nameMile(number: number) {
  return `${copy.mile} ${number}`
}
