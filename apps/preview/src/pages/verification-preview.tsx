import { CheckEmail } from 'base-native/verification'

import copy from '@/copy/verification.json'

export function VerificationPreview() {
  return (
    <CheckEmail
      heading={copy.checkHeading}
      resendLabel={copy.resend}
      sentLine={copy.sentLine}
    />
  )
}
