import { SignaturePad } from 'base-native/signature-pad'

import copy from '@/copy/signature-pad.json'
import { SAVED_SIGNATURE } from '@/pages/saved-signature'

export function SignaturePadSample() {
  return (
    <SignaturePad
      defaultValue={SAVED_SIGNATURE}
      entrance="none"
      label={copy.label}
    />
  )
}
