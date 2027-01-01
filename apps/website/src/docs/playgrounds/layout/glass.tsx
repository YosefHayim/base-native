import { Glass } from 'touchmade/glass'
import { ItemDescription, ItemTitle } from 'touchmade/item'
import { MovingBackground } from 'touchmade/moving-background'

import copy from '@/copy/glass.json'

import { createPlayground } from '@/docs/playground-section/playground'

const screenSize = { width: 300, padding: 24, borderRadius: 16 }

export const glassPlayground = createPlayground({
  control: Glass,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/glass': { Glass },
    'touchmade/item': { ItemDescription, ItemTitle },
    'touchmade/moving-background': { MovingBackground },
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
