import copy from '@/copy/sign-in-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { signInScreenPlayground } from '@/docs/playgrounds/sign-in-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { AccountFlow } from './account-flow'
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
      showcase={
        <ScreenPhone hint={copy.hint}>
          <AccountFlow startsAt="sign-in" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <SignInScreenPreview />
    </ComponentPage>
  )
}
