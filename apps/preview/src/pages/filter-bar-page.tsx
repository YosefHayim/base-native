import copy from '@/copy/filter-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { FilterBarPreview } from '@/pages/filter-bar-preview'

export function FilterBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/filter-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <FilterBarPreview />
    </ComponentPage>
  )
}
