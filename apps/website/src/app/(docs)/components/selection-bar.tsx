// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SelectionBarExamples } from '@/components/buttons/selection-bar/examples'
import { selectionBarPlayground } from '@/components/buttons/selection-bar/playground'
import { SelectionBarShowcase } from '@/components/buttons/selection-bar/showcase'
import copy from '@/components/buttons/selection-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
