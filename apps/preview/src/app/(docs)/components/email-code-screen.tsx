import copy from '@/copy/email-code-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { emailCodeScreenPlayground } from '@/docs/playgrounds/email-code-screen'
import { describeWords } from '@/docs/screen-words'
import { EmailCodeScreenExamples } from '@/pages/email-code-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/email-code-screen',
    copy.description,
  )
}

export default function EmailCodeScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={emailCodeScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('EmailCodeWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="email-code" />}
      title={copy.title}
    >
      <EmailCodeScreenExamples />
    </ComponentPage>
  )
}
