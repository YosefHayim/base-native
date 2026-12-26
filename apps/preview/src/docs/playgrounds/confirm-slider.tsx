import { ConfirmSlider } from 'base-native/confirm-slider'

import copy from '@/copy/confirm-slider.json'

import { createPlayground } from '../playground-section/playground'

const sliderWidth = { maxWidth: 320 }

function handleConfirm() {}

export const confirmSliderPlayground = createPlayground({
  control: ConfirmSlider,
  apiRows: copy.api,
  importsByPath: { 'base-native/confirm-slider': { ConfirmSlider } },
  start: (
    <ConfirmSlider
      confirmedLabel={copy.showcase.paid}
      label={copy.showcase.pay}
      style={sliderWidth}
      onConfirm={handleConfirm}
    />
  ),
})
