import copy from '@/copy/legal-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { legalScreenPlayground } from '@/docs/playgrounds/legal-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'

import { LegalScreenPreview } from './legal-screen-preview'

export function LegalScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={legalScreenPlayground}
      previewPath="/preview/legal-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('LegalWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="legal" />}
      title={copy.title}
    >
      <LegalScreenPreview />
    </ComponentPage>
  )
}
