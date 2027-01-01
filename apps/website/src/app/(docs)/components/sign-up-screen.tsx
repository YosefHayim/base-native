import { SignUpScreenExamples } from '@/components/screens/sign-up-screen/examples'
import { signUpScreenPlayground } from '@/components/screens/sign-up-screen/playground'
import copy from '@/components/screens/sign-up-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/sign-up-screen',
    copy.description,
  )
}

export default function SignUpScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={signUpScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('SignUpWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="sign-up" />}
      title={copy.title}
    >
      <SignUpScreenExamples />
    </ComponentPage>
  )
}
