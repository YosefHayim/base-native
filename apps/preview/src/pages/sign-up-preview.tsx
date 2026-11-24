import { SignUp } from 'base-native/sign-up'

import copy from '@/copy/sign-up.json'

export function SignUpPreview() {
  return <SignUp layout="simple" words={copy} />
}
