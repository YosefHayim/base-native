import { SocialButton } from 'touchmade/social-button'

import copy from '@/copy/social-button.json'

export function SocialButtonCardPicture() {
  return <SocialButton entrance="none" label={copy.google} platform="google" />
}
