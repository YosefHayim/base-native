import copy from '@/copy/filter-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { FilterBarPreview } from '@/pages/filter-bar-preview'

export function FilterBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/filter-bar"
      title={copy.title}
    >
      <FilterBarPreview />
    </ComponentPage>
  )
}
