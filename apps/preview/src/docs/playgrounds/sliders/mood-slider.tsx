import { MoodSlider } from 'touchmade/mood-slider'

import copy from '@/copy/mood-slider.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const sliderWidth = { width: 280, maxWidth: '100%' } as const

export const moodSliderPlayground = createPlayground({
  control: MoodSlider,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/mood-slider': { MoodSlider },
  },
  start: (
    <MoodSlider
      label={copy.freeLabel}
      value={70}
      onValueChange={changesSetting('value')}
      step={1}
      style={sliderWidth}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: { step: { type: 'number', least: 1, most: 50, step: 1 } },
})
