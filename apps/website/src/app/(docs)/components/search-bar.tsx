// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SearchBarExamples } from '@/components/fields/search-bar/examples'
import { searchBarPlayground } from '@/components/fields/search-bar/playground'
import { SearchBarShowcase } from '@/components/fields/search-bar/showcase'
import copy from '@/components/fields/search-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
