import copy from '@/copy/profile-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { profileScreenPlayground } from '@/docs/playgrounds/screens/profile-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { ProfileScreenExamples } from '@/examples/screens/profile-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/profile-screen',
    copy.description,
  )
}

export default function ProfileScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={profileScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('ProfileWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="profile" />}
      title={copy.title}
    >
      <ProfileScreenExamples />
    </ComponentPage>
  )
}
