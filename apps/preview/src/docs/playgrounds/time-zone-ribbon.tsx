import { TimeZoneRibbon } from 'base-native/time-zone-ribbon'

import copy from '@/copy/time-zone-ribbon.json'

import { createPlayground } from '../playground-section/playground'

export const timeZoneRibbonPlayground = createPlayground({
  control: TimeZoneRibbon,
  apiRows: copy.api,
  importsByPath: {
    'base-native/time-zone-ribbon': { TimeZoneRibbon },
  },
  start: <TimeZoneRibbon />,
})
