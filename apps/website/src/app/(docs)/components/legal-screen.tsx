import { LegalScreenExamples } from '@/components/screens/legal-screen/examples'
import { legalScreenPlayground } from '@/components/screens/legal-screen/playground'
import copy from '@/components/screens/legal-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'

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
