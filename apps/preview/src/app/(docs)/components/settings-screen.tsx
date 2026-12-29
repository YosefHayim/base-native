import copy from '@/copy/settings-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { settingsScreenPlayground } from '@/docs/playgrounds/screens/settings-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { SettingsScreenExamples } from '@/examples/screens/settings-screen-examples'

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
