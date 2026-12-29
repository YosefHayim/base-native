import { CopyButton } from 'touchmade/copy-button'

import { LabelledRow } from '../labelled-row'

export function CopyButtonPiece() {
  return (
    <LabelledRow label="Your code is NOA-24">
      <CopyButton label="Copy the code" text="NOA-24" />
    </LabelledRow>
  )
}
