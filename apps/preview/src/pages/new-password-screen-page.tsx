import copy from '@/copy/new-password-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { newPasswordScreenPlayground } from '@/docs/playgrounds/new-password-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { AccountFlow } from './account-flow'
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
      showcase={
        <ScreenPhone hint={copy.hint}>
          <AccountFlow startsAt="new-password" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <NewPasswordScreenPreview />
    </ComponentPage>
  )
}
