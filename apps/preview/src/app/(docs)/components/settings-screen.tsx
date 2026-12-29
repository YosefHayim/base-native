import copy from '@/copy/settings-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { settingsScreenPlayground } from '@/docs/playgrounds/settings-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { SettingsScreenExamples } from '@/pages/settings-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/settings-screen',
    copy.description,
  )
}

export default function SettingsScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={settingsScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('SettingsWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="settings" />}
      title={copy.title}
    >
      <SettingsScreenExamples />
    </ComponentPage>
  )
}
