import { FunnelChart } from 'touchmade/funnel-chart'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

export const funnelChartPlayground = createPlayground({
  control: FunnelChart,
  apiRows: copy.api,
  importsByPath: { 'touchmade/funnel-chart': { FunnelChart } },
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
