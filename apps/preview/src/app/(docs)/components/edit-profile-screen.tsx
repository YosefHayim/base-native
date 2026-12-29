import copy from '@/copy/edit-profile-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { editProfileScreenPlayground } from '@/docs/playgrounds/edit-profile-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { EditProfileScreenExamples } from '@/pages/edit-profile-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/edit-profile-screen',
    copy.description,
  )
}

export default function EditProfileScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={editProfileScreenPlayground}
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
      <EditProfileScreenExamples />
    </ComponentPage>
  )
}
