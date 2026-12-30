// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/search-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { searchBarPlayground } from '@/docs/playgrounds/fields/search-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SearchBarExamples } from '@/examples/fields/search-bar-examples'
import { SearchBarShowcase } from '@/examples/fields/search-bar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/search-bar',
    copy.description,
  )
}

export default function SearchBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={searchBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SearchBarShowcase />}
      title={copy.title}
    >
      <SearchBarExamples />
    </ComponentPage>
  )
}
