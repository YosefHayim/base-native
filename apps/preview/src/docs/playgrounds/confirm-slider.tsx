import { ConfirmSlider } from 'base-native/confirm-slider'

import copy from '@/copy/confirm-slider.json'

import {
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const sliderWidth = { width: 300, maxWidth: '100%' } as const

export const confirmSliderPlayground = createPlayground({
  control: ConfirmSlider,
  apiRows: copy.api,
  importsByPath: { 'base-native/confirm-slider': { ConfirmSlider } },
  start: (
    <ConfirmSlider
      confirmed={false}
      confirmedLabel={copy.showcase.paid}
      label={copy.showcase.pay}
      style={sliderWidth}
      onConfirm={changesSettingTo('confirmed', true, 'handleConfirm')}
    />
  ),
})
