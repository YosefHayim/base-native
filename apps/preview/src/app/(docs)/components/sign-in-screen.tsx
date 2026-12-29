import copy from '@/copy/sign-in-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { signInScreenPlayground } from '@/docs/playgrounds/sign-in-screen'
import { describeWords } from '@/docs/screen-words'
import { SignInScreenExamples } from '@/pages/sign-in-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/sign-in-screen',
    copy.description,
  )
}

export default function SignInScreenPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={signInScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('SignInWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="sign-in" />}
      title={copy.title}
    >
      <SignInScreenExamples />
    </ComponentPage>
  )
}
