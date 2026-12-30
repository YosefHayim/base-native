// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/filter-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { filterBarPlayground } from '@/docs/playgrounds/choices/filter-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FilterBarExamples } from '@/examples/choices/filter-bar-examples'
import { FilterBarShowcase } from '@/examples/choices/filter-bar-showcase'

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
