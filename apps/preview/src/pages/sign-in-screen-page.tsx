import copy from '@/copy/sign-in-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { signInScreenPlayground } from '@/docs/playgrounds/sign-in-screen'
import { describeWords } from '@/docs/screen-words'

import { SignInScreenPreview } from './sign-in-screen-preview'

export function SignInScreenPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={signInScreenPlayground}
      previewPath="/preview/sign-in-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('SignInWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="sign-in" />}
      title={copy.title}
    >
      <SignInScreenPreview />
    </ComponentPage>
  )
}
