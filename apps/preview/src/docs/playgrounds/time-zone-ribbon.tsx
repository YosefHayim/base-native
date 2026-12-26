import { TimeZoneRibbon } from 'base-native/time-zone-ribbon'

import copy from '@/copy/time-zone-ribbon.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const cities = [copy.homeCity, copy.awayCity, copy.thirdCity]
const ribbonWidth = { width: 320, maxWidth: '100%' } as const

export const timeZoneRibbonPlayground = createPlayground({
  control: TimeZoneRibbon,
  apiRows: copy.api,
  importsByPath: {
    'base-native/time-zone-ribbon': { TimeZoneRibbon },
  },
  start: (
    <TimeZoneRibbon
      cities={cities}
      label={copy.showcaseLabel}
      step={30}
      style={ribbonWidth}
      value={840}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    value: { type: 'number', least: 0, most: 1410, step: 30 },
    step: { type: 'number', least: 5, most: 60, step: 5 },
  },
})
