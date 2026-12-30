import { SocialButton } from 'touchmade/social-button'

import copy from '@/copy/social-button.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const socialButtonPlayground = createPlayground({
  control: SocialButton,
  apiRows: copy.api,
  kinds: {
    glow: {
      type: 'examples',
      examples: {
        calm: { opacity: 0.25, blur: 6 },
        sharp: { opacity: 1, blur: 0, spread: 1 },
        wide: { opacity: 0.6, blur: 20, spread: 4 },
        none: 'none',
      },
    },
  },
  importsByPath: { 'touchmade/social-button': { SocialButton } },
  start: (
    <SocialButton
      words={{
        finished: copy.showcaseWelcome,
        failed: copy.showcaseTryAgain,
        loading: copy.showcaseOpeningGoogle,
      }}
      label={copy.showcaseGoogle}
      platform="google"
      status="loading"
    />
  ),
})
