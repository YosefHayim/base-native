import copy from '@/copy/edit-profile-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { editProfileScreenPlayground } from '@/docs/playgrounds/edit-profile-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'

import { EditProfileScreenPreview } from './edit-profile-screen-preview'

export function EditProfileScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={editProfileScreenPlayground}
      previewPath="/preview/edit-profile-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('EditProfileWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="edit-profile" />}
      title={copy.title}
    >
      <EditProfileScreenPreview />
    </ComponentPage>
  )
}
