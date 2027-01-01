// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FilterBarExamples } from '@/components/choices/filter-bar/examples'
import { filterBarPlayground } from '@/components/choices/filter-bar/playground'
import { FilterBarShowcase } from '@/components/choices/filter-bar/showcase'
import copy from '@/components/choices/filter-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/filter-bar',
    copy.description,
  )
}

export default function FilterBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={filterBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FilterBarShowcase />}
      title={copy.title}
    >
      <FilterBarExamples />
    </ComponentPage>
  )
}
