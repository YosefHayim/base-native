import { GroupedBars } from 'base-native/grouped-bars'

import copy from '@/copy/grouped-bars.json'
import { listFerrySeries } from '@/pages/grouped-bars-weeks'

import { FittedSample } from './sample-frame'

const sampleWidth = 292
const sampleHeight = 254
const spring = { first: 14, last: 21 }
const series = listFerrySeries(copy.island)

export function GroupedBarsSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <GroupedBars
        defaultSpan={spring}
        entrance="none"
        label={copy.showcaseLabel}
        series={series}
      />
    </FittedSample>
  )
}
