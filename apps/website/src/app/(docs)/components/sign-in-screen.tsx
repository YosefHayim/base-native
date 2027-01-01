import { SignInScreenExamples } from '@/components/screens/sign-in-screen/examples'
import { signInScreenPlayground } from '@/components/screens/sign-in-screen/playground'
import copy from '@/components/screens/sign-in-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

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
