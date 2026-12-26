import { JourneyLine } from 'base-native/journey-line'

import copy from '@/copy/journey-line.json'

import { createPlayground } from '../playground-section/playground'

export const journeyLinePlayground = createPlayground({
  control: JourneyLine,
  apiRows: copy.api,
  importsByPath: {
    'base-native/journey-line': { JourneyLine },
  },
  start: <JourneyLine />,
})
