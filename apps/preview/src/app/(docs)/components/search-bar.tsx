import copy from '@/copy/search-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { searchBarPlayground } from '@/docs/playgrounds/search-bar'
import { SearchBarExamples } from '@/pages/search-bar-examples'
import { SearchBarShowcase } from '@/pages/search-bar-showcase'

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
