import copy from '@/copy/search-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { searchScreenPlayground } from '@/docs/playgrounds/search-screen'
import { describeWords } from '@/docs/screen-words'
import { SearchScreenShowcase } from '@/pages/search-screen-showcase'
import { SearchScreenPreview } from './search-screen-preview'

export function SearchScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={searchScreenPlayground}
      previewPath="/preview/search-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('SearchWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SearchScreenShowcase />}
      title={copy.title}
    >
      <SearchScreenPreview />
    </ComponentPage>
  )
}
