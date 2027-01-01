import copy from '@/copy/sign-up-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { signUpScreenPlayground } from '@/docs/playgrounds/screens/sign-up-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'
import { SignUpScreenExamples } from '@/examples/screens/sign-up-screen-examples'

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
