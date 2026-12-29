import { Slider } from 'touchmade/slider'

import { LabelledPart } from '../labelled-part'

export function SliderPiece() {
  return (
    <LabelledPart label="How far">
      <Slider defaultValue={[40]} label="How far" />
    </LabelledPart>
  )
}
