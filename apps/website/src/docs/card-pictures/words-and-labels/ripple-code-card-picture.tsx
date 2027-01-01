import { RippleCode } from 'touchmade/ripple-code'

import copy from '@/copy/ripple-code.json'

export function RippleCodeCardPicture() {
  return (
    <RippleCode
      entrance="none"
      label={copy.showcase.label}
      text={copy.sample}
    />
  )
}
