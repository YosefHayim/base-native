import { Textarea } from 'touchmade/textarea'

import { LabelledPart } from '../labelled-part'

export function TextareaPiece() {
  return (
    <LabelledPart label="A note">
      <Textarea label="A note" placeholder="Write something to remember" />
    </LabelledPart>
  )
}
