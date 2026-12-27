import { Glass } from 'base-native/glass'
import { ItemDescription, ItemTitle } from 'base-native/item'
import { MovingBackground } from 'base-native/moving-background'

import copy from '@/copy/glass.json'

import { createPlayground } from '../playground-section/playground'

const screenSize = { width: 300, padding: 24, borderRadius: 16 }

export const glassPlayground = createPlayground({
  control: Glass,
  apiRows: copy.api,
  importsByPath: {
    'base-native/glass': { Glass },
    'base-native/item': { ItemDescription, ItemTitle },
    'base-native/moving-background': { MovingBackground },
  },
  start: (
    <MovingBackground color="#0f766e" style={screenSize} variant="lines">
      <Glass>
        <ItemTitle>{copy.sampleTitle}</ItemTitle>
        <ItemDescription>{copy.sampleLine}</ItemDescription>
      </Glass>
    </MovingBackground>
  ),
  leavesOut: ['blur'],
})
