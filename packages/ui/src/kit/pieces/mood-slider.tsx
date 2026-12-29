import { MoodSlider } from 'touchmade/mood-slider'

import { LabelledPart } from '../labelled-part'

export function MoodSliderPiece() {
  return (
    <LabelledPart label="How was your day?">
      <MoodSlider defaultValue={75} label="How was your day?" />
    </LabelledPart>
  )
}
