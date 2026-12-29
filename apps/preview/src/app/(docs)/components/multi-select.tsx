import copy from '@/copy/multi-select.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { multiSelectPlayground } from '@/docs/playgrounds/multi-select'
import { MultiSelectExamples } from '@/pages/multi-select-examples'
import { MultiSelectShowcase } from '@/pages/multi-select-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/multi-select',
    copy.description,
  )
}

export default function MultiSelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={multiSelectPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MultiSelectShowcase />}
      title={copy.title}
    >
      <MultiSelectExamples />
    </ComponentPage>
  )
}
