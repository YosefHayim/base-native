import copy from '@/copy/ask-permission-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { describeWords } from '@/docs/screen-words'

import { AskPermissionScreenPreview } from './ask-permission-screen-preview'

export function AskPermissionScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/ask-permission-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('AskPermissionWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="notifications" />}
      title={copy.title}
    >
      <AskPermissionScreenPreview />
    </ComponentPage>
  )
}
