import copy from '@/copy/sign-up-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { signUpScreenPlayground } from '@/docs/playgrounds/sign-up-screen'
import { describeWords } from '@/docs/screen-words'
import { SignUpScreenExamples } from '@/pages/sign-up-screen-examples'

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
