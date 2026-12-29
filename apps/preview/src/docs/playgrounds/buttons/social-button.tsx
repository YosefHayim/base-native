import { SocialButton } from 'touchmade/social-button'

import copy from '@/copy/social-button.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const socialButtonPlayground = createPlayground({
  control: SocialButton,
  apiRows: copy.api,
  importsByPath: { 'touchmade/social-button': { SocialButton } },
  start: (
    <SocialButton
      doneLabel={copy.showcaseWelcome}
      failedLabel={copy.showcaseTryAgain}
      label={copy.showcaseGoogle}
      loadingLabel={copy.showcaseOpeningGoogle}
      platform="google"
      status="loading"
    />
  ),
})
