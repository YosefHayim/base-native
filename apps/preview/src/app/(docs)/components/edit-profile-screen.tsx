import copy from '@/copy/edit-profile-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { editProfileScreenPlayground } from '@/docs/playgrounds/screens/edit-profile-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { EditProfileScreenExamples } from '@/examples/screens/edit-profile-screen-examples'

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
