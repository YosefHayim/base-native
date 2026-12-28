import copy from '@/copy/settings-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { settingsScreenPlayground } from '@/docs/playgrounds/settings-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'

import { SettingsScreenPreview } from './settings-screen-preview'

export function SettingsScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={settingsScreenPlayground}
      previewPath="/preview/settings-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('SettingsWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="settings" />}
      title={copy.title}
    >
      <SettingsScreenPreview />
    </ComponentPage>
  )
}
