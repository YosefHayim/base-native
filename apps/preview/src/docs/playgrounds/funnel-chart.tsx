import { FunnelChart } from 'base-native/funnel-chart'

import copy from '@/copy/funnel-chart.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const funnelChartPlayground = createPlayground({
  control: FunnelChart,
  apiRows: copy.api,
  importsByPath: { 'base-native/funnel-chart': { FunnelChart } },
  start: (
    <FunnelChart
      label={copy.sampleLabel}
      onValueChange={changesSetting('value')}
      steps={copy.sampleSteps}
      value="Booked"
    />
  ),
  leavesOut: ['defaultValue'],
})
