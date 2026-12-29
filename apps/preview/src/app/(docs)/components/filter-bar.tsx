import copy from '@/copy/filter-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { filterBarPlayground } from '@/docs/playgrounds/filter-bar'
import { FilterBarExamples } from '@/pages/filter-bar-examples'
import { FilterBarShowcase } from '@/pages/filter-bar-showcase'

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
