import { ComponentPage } from '@/docs/component-page'
import { TablePreview } from '@/pages/table-preview'

import copy from '@/copy/table.json'

export function TablePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/table"
      title={copy.title}
    >
      <TablePreview />
    </ComponentPage>
  )
}
