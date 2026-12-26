import { SocialButton } from 'base-native/social-button'

import copy from '@/copy/social-button.json'

import { createPlayground } from '../playground-section/playground'

export const socialButtonPlayground = createPlayground({
  control: SocialButton,
  apiRows: copy.api,
  importsByPath: { 'base-native/social-button': { SocialButton } },
  start: <SocialButton label={copy.showcaseGoogle} platform="google" />,
})
