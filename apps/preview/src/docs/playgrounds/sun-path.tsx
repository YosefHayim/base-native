import { SunPath } from 'base-native/sun-path'

import copy from '@/copy/sun-path.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const skyWidth = { maxWidth: 360 }

export const sunPathPlayground = createPlayground({
  control: SunPath,
  apiRows: copy.api,
  importsByPath: {
    'base-native/sun-path': { SunPath },
  },
  start: (
    <SunPath
      label={copy.showcaseLabel}
      marks={[{ minute: 1180, label: copy.showcaseMark }]}
      step={5}
      style={skyWidth}
      sunrise={371}
      sunset={1265}
      value={1105}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    sunrise: { type: 'number', least: 240, most: 600, step: 15 },
    sunset: { type: 'number', least: 900, most: 1380, step: 15 },
    value: { type: 'number', least: 0, most: 1435, step: 5 },
    step: { type: 'number', least: 5, most: 60, step: 5 },
  },
})
