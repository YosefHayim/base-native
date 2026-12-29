import copy from '@/copy/profile-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { profileScreenPlayground } from '@/docs/playgrounds/profile-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { ProfileScreenExamples } from '@/pages/profile-screen-examples'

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
