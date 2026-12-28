import copy from '@/copy/new-password-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { newPasswordScreenPlayground } from '@/docs/playgrounds/new-password-screen'
import { describeWords } from '@/docs/screen-words'

import { NewPasswordScreenPreview } from './new-password-screen-preview'

export function NewPasswordScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={newPasswordScreenPlayground}
      previewPath="/preview/new-password-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('NewPasswordWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="new-password" />}
      title={copy.title}
    >
      <NewPasswordScreenPreview />
    </ComponentPage>
  )
}
