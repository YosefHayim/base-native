import copy from '@/copy/search-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { searchScreenPlayground } from '@/docs/playgrounds/search-screen'
import { describeWords } from '@/docs/screen-words'
import { SearchScreenExamples } from '@/pages/search-screen-examples'
import { SearchScreenShowcase } from '@/pages/search-screen-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/search-screen',
    copy.description,
  )
}

export default function SearchScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={searchScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('SearchWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SearchScreenShowcase />}
      title={copy.title}
    >
      <SearchScreenExamples />
    </ComponentPage>
  )
}
