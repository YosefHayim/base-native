import { JourneyLine } from 'base-native/journey-line'

import copy from '@/copy/journey-line.json'

import { createPlayground } from '../playground-section/playground'

const lineWidth = { width: 280, maxWidth: '100%' } as const

export const journeyLinePlayground = createPlayground({
  control: JourneyLine,
  apiRows: copy.api,
  importsByPath: {
    'base-native/journey-line': { JourneyLine },
  },
  start: (
    <JourneyLine
      label={copy.playgroundLabel}
      layout="vertical"
      now={878}
      stops={[
        { id: 'porto', title: 'Porto', planned: 860 },
        { id: 'aveiro', title: 'Aveiro', planned: 892, expected: 904 },
        { id: 'lisboa', title: 'Lisboa', planned: 1014, expected: 1026 },
      ]}
      style={lineWidth}
    />
  ),
  kinds: { now: { type: 'number', least: 860, most: 1030, step: 2 } },
})
