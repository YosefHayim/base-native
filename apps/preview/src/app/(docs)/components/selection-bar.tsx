// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/selection-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { selectionBarPlayground } from '@/docs/playgrounds/buttons/selection-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SelectionBarExamples } from '@/examples/buttons/selection-bar-examples'
import { SelectionBarShowcase } from '@/examples/buttons/selection-bar-showcase'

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
