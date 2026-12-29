import copy from '@/copy/select.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { selectPlayground } from '@/docs/playgrounds/select'
import { SelectExamples } from '@/pages/select-examples'
import { SelectShowcase } from '@/pages/select-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/select',
    copy.description,
  )
}

export default function SelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={selectPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SelectShowcase />}
      title={copy.title}
    >
      <SelectExamples />
    </ComponentPage>
  )
}
