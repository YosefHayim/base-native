import { ItemTitle } from 'touchmade/item'
import { MovingBackground } from 'touchmade/moving-background'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const screenSize = { width: 300, height: 220, padding: 20, borderRadius: 16 }

export const movingBackgroundPlayground = createPlayground({
  control: MovingBackground,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/item': { ItemTitle },
    'touchmade/moving-background': { MovingBackground },
  },
  start: (
    <MovingBackground color="#5b5bd6" style={screenSize} variant="glow">
      <ItemTitle>{copy.sampleWords}</ItemTitle>
    </MovingBackground>
  ),
})
