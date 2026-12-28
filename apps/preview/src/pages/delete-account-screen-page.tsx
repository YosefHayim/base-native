import copy from '@/copy/delete-account-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { deleteAccountScreenPlayground } from '@/docs/playgrounds/delete-account-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'

import { DeleteAccountScreenPreview } from './delete-account-screen-preview'

export function DeleteAccountScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={deleteAccountScreenPlayground}
      previewPath="/preview/delete-account-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('DeleteAccountWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="delete-account" />}
      title={copy.title}
    >
      <DeleteAccountScreenPreview />
    </ComponentPage>
  )
}
