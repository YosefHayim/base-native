import { ConfirmSlider } from 'base-native/confirm-slider'

import copy from '@/copy/confirm-slider.json'

export function ConfirmSliderSample() {
  return (
    <ConfirmSlider
      confirmedLabel={copy.sampleDone}
      entrance="none"
      label={copy.sampleLabel}
      onConfirm={stayConfirmed}
    />
  )
}

function stayConfirmed() {}
