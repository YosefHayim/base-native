import copy from '@/copy/kbd.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { kbdPlayground } from '@/docs/playgrounds/kbd'
import { KbdExamples } from '@/pages/kbd-examples'
import { KbdShowcase } from '@/pages/kbd-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/kbd', copy.description)
}

export default function KbdPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={kbdPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<KbdShowcase />}
      title={copy.title}
    >
      <KbdExamples />
    </ComponentPage>
  )
}
