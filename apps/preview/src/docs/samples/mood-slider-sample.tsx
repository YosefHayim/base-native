import { MoodSlider } from 'base-native/mood-slider'

import copy from '@/copy/mood-slider.json'

const sampleWidth = { width: 200 }

export function MoodSliderSample() {
  return (
    <MoodSlider
      defaultValue={86}
      label={copy.sampleLabel}
      style={sampleWidth}
    />
  )
}
