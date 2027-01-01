// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ComboboxExamples } from '@/components/choices/combobox/examples'
import { comboboxPlayground } from '@/components/choices/combobox/playground'
import { ComboboxShowcase } from '@/components/choices/combobox/showcase'
import copy from '@/components/choices/combobox/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
