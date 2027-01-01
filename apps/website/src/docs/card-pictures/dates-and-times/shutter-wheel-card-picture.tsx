import { ShutterWheel } from 'touchmade/shutter-wheel'

import copy from '@/copy/shutter-wheel.json'

export function ShutterWheelCardPicture() {
  return (
    <ShutterWheel
      defaultValue={25}
      label={copy.showcase.label}
      max={90}
      min={5}
      size="sm"
      step={5}
      unit={copy.showcase.unit}
    />
  )
}
