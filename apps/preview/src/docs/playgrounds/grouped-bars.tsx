import { GroupedBars } from 'base-native/grouped-bars'

import copy from '@/copy/grouped-bars.json'

import { createPlayground } from '../playground-section/playground'

const chartWidth = { width: 280 }

export const groupedBarsPlayground = createPlayground({
  control: GroupedBars,
  apiRows: copy.api,
  importsByPath: {
    'base-native/grouped-bars': { GroupedBars },
  },
  start: (
    <GroupedBars
      label={copy.sumLabel}
      series={copy.sumSeries}
      style={chartWidth}
    />
  ),
})
