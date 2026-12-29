import copy from '@/copy/sign-in-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { signInScreenPlayground } from '@/docs/playgrounds/screens/sign-in-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'
import { SignInScreenExamples } from '@/examples/screens/sign-in-screen-examples'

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
