import { Typewriter } from 'touchmade/typewriter'

import copy from '@/copy/typewriter.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const typewriterPlayground = createPlayground({
  control: Typewriter,
  apiRows: copy.api,
  importsByPath: { 'touchmade/typewriter': { Typewriter } },
  start: (
    <Typewriter
      lines={copy.loopLines}
      loop={true}
      lettersPerSecond={28}
      size="lg"
    />
  ),
  kinds: {
    lettersPerSecond: { type: 'number', least: 10, most: 70, step: 2 },
  },
})
