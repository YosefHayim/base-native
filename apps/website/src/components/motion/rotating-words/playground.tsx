import { RotatingWords } from 'touchmade/rotating-words'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const rotatingWordsPlayground = createPlayground({
  control: RotatingWords,
  apiRows: copy.api,
  importsByPath: { 'touchmade/rotating-words': { RotatingWords } },
  start: (
    <RotatingWords
      loop={true}
      pause={2200}
      sentence={copy.showcaseSentence}
      words={copy.showcaseWords}
    />
  ),
  kinds: {
    pause: { type: 'number', least: 800, most: 5000, step: 200 },
  },
})
