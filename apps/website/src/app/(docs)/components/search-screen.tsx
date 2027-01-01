import copy from '@/copy/search-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { searchScreenPlayground } from '@/docs/playgrounds/screens/search-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SearchScreenExamples } from '@/examples/screens/search-screen-examples'
import { SearchScreenShowcase } from '@/examples/screens/search-screen-showcase'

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
