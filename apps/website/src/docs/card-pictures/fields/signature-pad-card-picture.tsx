import { SignaturePad } from 'touchmade/signature-pad'

import copy from '@/copy/signature-pad.json'
import { SAVED_SIGNATURE } from '@/examples/fields/saved-signature'

export function SignaturePadCardPicture() {
  return (
    <SignaturePad
      defaultValue={SAVED_SIGNATURE}
      entrance="none"
      label={copy.label}
    />
  )
}
