import copy from '@/copy/legal-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { legalScreenPlayground } from '@/docs/playgrounds/legal-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { LegalScreenExamples } from '@/pages/legal-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/legal-screen',
    copy.description,
  )
}

export default function LegalScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={legalScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('LegalWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="legal" />}
      title={copy.title}
    >
      <LegalScreenExamples />
    </ComponentPage>
  )
}
