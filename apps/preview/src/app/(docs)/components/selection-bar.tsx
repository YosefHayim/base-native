import copy from '@/copy/selection-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { selectionBarPlayground } from '@/docs/playgrounds/selection-bar'
import { SelectionBarExamples } from '@/pages/selection-bar-examples'
import { SelectionBarShowcase } from '@/pages/selection-bar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/selection-bar',
    copy.description,
  )
}

export default function SelectionBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={selectionBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SelectionBarShowcase />}
      title={copy.title}
    >
      <SelectionBarExamples />
    </ComponentPage>
  )
}
