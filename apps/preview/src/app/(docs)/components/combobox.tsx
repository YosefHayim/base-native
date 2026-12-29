import copy from '@/copy/combobox.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { comboboxPlayground } from '@/docs/playgrounds/combobox'
import { ComboboxExamples } from '@/pages/combobox-examples'
import { ComboboxShowcase } from '@/pages/combobox-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/combobox',
    copy.description,
  )
}

export default function ComboboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={comboboxPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ComboboxShowcase />}
      title={copy.title}
    >
      <ComboboxExamples />
    </ComponentPage>
  )
}
