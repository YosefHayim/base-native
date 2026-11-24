import { ComponentPage } from '@/docs/component-page'
import { PaginationPreview } from '@/pages/pagination-preview'

import copy from '@/copy/pagination.json'

export function PaginationPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/pagination"
      title={copy.title}
    >
      <PaginationPreview />
    </ComponentPage>
  )
}
