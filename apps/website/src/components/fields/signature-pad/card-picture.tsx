import { SignaturePad } from 'touchmade/signature-pad'
import { SAVED_SIGNATURE } from './saved-signature'
import copy from './words.json'

export function SignaturePadCardPicture() {
  return (
    <SignaturePad
      defaultValue={SAVED_SIGNATURE}
      entrance="none"
      label={copy.label}
    />
  )
}
