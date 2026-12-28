import copy from '@/copy/sign-up-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { signUpScreenPlayground } from '@/docs/playgrounds/sign-up-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { AccountFlow } from './account-flow'
import { SignUpScreenPreview } from './sign-up-screen-preview'

export function SignUpScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={signUpScreenPlayground}
      previewPath="/preview/sign-up-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('SignUpWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <AccountFlow startsAt="sign-up" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <SignUpScreenPreview />
    </ComponentPage>
  )
}
