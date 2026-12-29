import copy from '@/copy/forgot-password-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { forgotPasswordScreenPlayground } from '@/docs/playgrounds/forgot-password-screen'
import { describeWords } from '@/docs/screen-words'
import { ForgotPasswordScreenExamples } from '@/pages/forgot-password-screen-examples'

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
