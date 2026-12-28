import copy from '@/copy/email-code-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { emailCodeScreenPlayground } from '@/docs/playgrounds/email-code-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { AccountFlow } from './account-flow'
import { EmailCodeScreenPreview } from './email-code-screen-preview'

export function EmailCodeScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={emailCodeScreenPlayground}
      previewPath="/preview/email-code-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('EmailCodeWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <AccountFlow startsAt="email-code" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <EmailCodeScreenPreview />
    </ComponentPage>
  )
}
