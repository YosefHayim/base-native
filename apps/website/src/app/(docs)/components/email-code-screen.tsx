import { EmailCodeScreenExamples } from '@/components/screens/email-code-screen/examples'
import { emailCodeScreenPlayground } from '@/components/screens/email-code-screen/playground'
import copy from '@/components/screens/email-code-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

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
