import { MoodSlider } from 'touchmade/mood-slider'

import copy from '@/copy/mood-slider.json'

const cardPictureWidth = { width: 200 }

export function MoodSliderCardPicture() {
  return (
    <MoodSlider
      defaultValue={86}
      label={copy.sampleLabel}
      style={cardPictureWidth}
    />
  )
}
