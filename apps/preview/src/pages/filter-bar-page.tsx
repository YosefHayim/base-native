import copy from '@/copy/filter-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { filterBarPlayground } from '@/docs/playgrounds/filter-bar'
import { FilterBarPreview } from '@/pages/filter-bar-preview'
import { FilterBarShowcase } from '@/pages/filter-bar-showcase'

export function FilterBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={filterBarPlayground}
      previewPath="/preview/filter-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FilterBarShowcase />}
      title={copy.title}
    >
      <FilterBarPreview />
    </ComponentPage>
  )
}
