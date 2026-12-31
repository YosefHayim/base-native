// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/multi-select.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { multiSelectPlayground } from '@/docs/playgrounds/choices/multi-select'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MultiSelectExamples } from '@/examples/choices/multi-select-examples'
import { MultiSelectShowcase } from '@/examples/choices/multi-select-showcase'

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
