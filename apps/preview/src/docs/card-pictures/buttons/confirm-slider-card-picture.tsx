import { ConfirmSlider } from 'touchmade/confirm-slider'

import copy from '@/copy/confirm-slider.json'

export function ConfirmSliderCardPicture() {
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
