// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/combobox.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { comboboxPlayground } from '@/docs/playgrounds/choices/combobox'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ComboboxExamples } from '@/examples/choices/combobox-examples'
import { ComboboxShowcase } from '@/examples/choices/combobox-showcase'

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
