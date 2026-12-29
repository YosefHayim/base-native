import { TideChart } from 'touchmade/tide-chart'

import copy from '@/copy/tide-chart.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const seaWidth = { maxWidth: 360 }

export const tideChartPlayground = createPlayground({
  control: TideChart,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/tide-chart': { TideChart },
  },
  start: (
    <TideChart
      label={copy.showcaseLabel}
      onValueChange={changesSetting('value')}
      readings={[
        { minute: -190, height: 11.2 },
        { minute: 205, height: 1.9 },
        { minute: 560, height: 11.6 },
        { minute: 945, height: 2.2 },
        { minute: 1290, height: 11.9 },
        { minute: 1680, height: 1.7 },
      ]}
      style={seaWidth}
      sunrise={387}
      sunset={1302}
      value={440}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    sunrise: { type: 'number', least: 240, most: 600, step: 15 },
    sunset: { type: 'number', least: 900, most: 1380, step: 15 },
    value: { type: 'number', least: 0, most: 1430, step: 10 },
    step: { type: 'number', least: 5, most: 60, step: 5 },
    longestGap: { type: 'number', least: 60, most: 780, step: 60 },
  },
})
