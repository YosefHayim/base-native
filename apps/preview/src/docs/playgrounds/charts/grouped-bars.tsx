import { GroupedBars } from 'touchmade/grouped-bars'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/grouped-bars.json'

import { createPlayground } from '@/docs/playground-section/playground'

const chartWidth = { width: 280 }

export const groupedBarsPlayground = createPlayground({
  control: GroupedBars,
  apiRows: copy.api,
  otherKitParts: [Tabs, TabsList, TabsTrigger],
  importsByPath: {
    'touchmade/grouped-bars': { GroupedBars },
  },
  start: (
    <GroupedBars
      label={copy.sumLabel}
      series={copy.sumSeries}
      style={chartWidth}
    />
  ),
})
