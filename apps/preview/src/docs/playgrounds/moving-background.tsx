import { ItemTitle } from 'base-native/item'
import { MovingBackground } from 'base-native/moving-background'

import copy from '@/copy/moving-background.json'

import { createPlayground } from '../playground-section/playground'

const screenSize = { width: 300, height: 220, padding: 20, borderRadius: 16 }

export const movingBackgroundPlayground = createPlayground({
  control: MovingBackground,
  apiRows: copy.api,
  importsByPath: {
    'base-native/item': { ItemTitle },
    'base-native/moving-background': { MovingBackground },
  },
  start: (
    <MovingBackground color="#5b5bd6" style={screenSize} variant="glow">
      <ItemTitle>{copy.sampleWords}</ItemTitle>
    </MovingBackground>
  ),
})
