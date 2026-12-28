import copy from '@/copy/sign-up-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { signUpScreenPlayground } from '@/docs/playgrounds/sign-up-screen'
import { describeWords } from '@/docs/screen-words'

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
      showcase={<AccountPhone startsAt="sign-up" />}
      title={copy.title}
    >
      <SignUpScreenPreview />
    </ComponentPage>
  )
}
