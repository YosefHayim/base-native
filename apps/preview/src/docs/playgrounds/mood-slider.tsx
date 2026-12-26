import { MoodSlider } from 'base-native/mood-slider'

import copy from '@/copy/mood-slider.json'

import { createPlayground } from '../playground-section/playground'

export const moodSliderPlayground = createPlayground({
  control: MoodSlider,
  apiRows: copy.api,
  importsByPath: {
    'base-native/mood-slider': { MoodSlider },
  },
  start: <MoodSlider />,
})
