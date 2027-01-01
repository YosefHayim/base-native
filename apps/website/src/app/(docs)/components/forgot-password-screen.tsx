import { ForgotPasswordScreenExamples } from '@/components/screens/forgot-password-screen/examples'
import { forgotPasswordScreenPlayground } from '@/components/screens/forgot-password-screen/playground'
import copy from '@/components/screens/forgot-password-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/forgot-password-screen',
    copy.description,
  )
}

export default function ForgotPasswordScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={forgotPasswordScreenPlayground}
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('ForgotPasswordWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="forgot-password" />}
      title={copy.title}
    >
      <ForgotPasswordScreenExamples />
    </ComponentPage>
  )
}
