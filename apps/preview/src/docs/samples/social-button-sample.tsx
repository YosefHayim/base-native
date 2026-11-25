import { SocialButton } from 'base-native/social-button'

import copy from '@/copy/social-button.json'

export function SocialButtonSample() {
  return <SocialButton entrance="none" label={copy.google} platform="google" />
}
