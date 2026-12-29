import { Stepper } from 'touchmade/stepper'

import { LabelledRow } from '../labelled-row'

export function StepperPiece() {
  return (
    <LabelledRow label="How many">
      <Stepper defaultValue={2} max={10} min={1} />
    </LabelledRow>
  )
}
