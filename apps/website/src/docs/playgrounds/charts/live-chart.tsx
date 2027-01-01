import { LiveChart } from 'touchmade/live-chart'

import copy from '@/copy/live-chart.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const chartWidth = { width: 280 }

export const liveChartPlayground = createPlayground({
  control: LiveChart,
  apiRows: copy.api,
  importsByPath: { 'touchmade/live-chart': { LiveChart } },
  kinds: {
    seconds: { type: 'number', least: 10, most: 60, step: 5 },
    gapAfter: { type: 'number', least: 1, most: 10, step: 1 },
    min: { type: 'number', least: 0, most: 180, step: 20 },
    max: { type: 'number', least: 240, most: 400, step: 20 },
  },
  start: (
    <LiveChart
      gapAfter={3}
      label={copy.sampleLabel}
      max={260}
      min={160}
      onPausedChange={changesSetting('paused')}
      paused={false}
      points={copy.playPoints}
      seconds={30}
      style={chartWidth}
    />
  ),
})
