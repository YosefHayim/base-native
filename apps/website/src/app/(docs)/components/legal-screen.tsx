import copy from '@/copy/legal-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { legalScreenPlayground } from '@/docs/playgrounds/screens/legal-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { LegalScreenExamples } from '@/examples/screens/legal-screen-examples'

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
