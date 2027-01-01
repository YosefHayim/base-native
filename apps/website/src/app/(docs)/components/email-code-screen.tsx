import copy from '@/copy/email-code-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { emailCodeScreenPlayground } from '@/docs/playgrounds/screens/email-code-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'
import { EmailCodeScreenExamples } from '@/examples/screens/email-code-screen-examples'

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
