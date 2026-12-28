import copy from '@/copy/help-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { helpScreenPlayground } from '@/docs/playgrounds/help-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'

import { HelpScreenPreview } from './help-screen-preview'

export function HelpScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={helpScreenPlayground}
      previewPath="/preview/help-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('HelpWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="help" />}
      title={copy.title}
    >
      <HelpScreenPreview />
    </ComponentPage>
  )
}
