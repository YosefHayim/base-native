import { Dial } from 'touchmade/dial'

import copy from '@/copy/dial.json'

export function DialCardPicture() {
  return (
    <Dial
      defaultValue={21.5}
      label={copy.sampleLabel}
      max={30}
      min={5}
      size="sm"
      step={0.5}
      unit={copy.degreeUnit}
    />
  )
}
