import copy from '@/copy/email-code-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { describeWords } from '@/docs/screen-words'

import { EmailCodeScreenPreview } from './email-code-screen-preview'

export function EmailCodeScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/email-code-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('EmailCodeWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="email-code" />}
      title={copy.title}
    >
      <EmailCodeScreenPreview />
    </ComponentPage>
  )
}
