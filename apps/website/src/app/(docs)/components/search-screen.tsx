import { SearchScreenExamples } from '@/components/screens/search-screen/examples'
import { searchScreenPlayground } from '@/components/screens/search-screen/playground'
import { SearchScreenShowcase } from '@/components/screens/search-screen/showcase'
import copy from '@/components/screens/search-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
