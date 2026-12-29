import { SocialButton } from 'touchmade/social-button'

import copy from '@/copy/social-button.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const socialButtonPlayground = createPlayground({
  control: SocialButton,
  apiRows: copy.api,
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
