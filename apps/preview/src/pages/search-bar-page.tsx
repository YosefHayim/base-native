import copy from '@/copy/search-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { SearchBarPreview } from '@/pages/search-bar-preview'
import { SearchBarShowcase } from '@/pages/search-bar-showcase'

export function SearchBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/search-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SearchBarShowcase />}
      title={copy.title}
    >
      <SearchBarPreview />
    </ComponentPage>
  )
}
