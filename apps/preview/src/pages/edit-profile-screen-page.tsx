import copy from '@/copy/edit-profile-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { editProfileScreenPlayground } from '@/docs/playgrounds/edit-profile-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { EditProfileScreenPreview } from './edit-profile-screen-preview'
import { ProfileFlow } from './profile-flow'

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
      showcase={
        <ScreenPhone hint={copy.hint}>
          <ProfileFlow startsAt="edit" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <EditProfileScreenPreview />
    </ComponentPage>
  )
}
