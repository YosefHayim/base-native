import { ComponentPage } from '@/docs/component-page'
import { BreadcrumbPreview } from '@/pages/breadcrumb-preview'

import copy from '@/copy/breadcrumb.json'

export function BreadcrumbPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/breadcrumb"
      title={copy.title}
    >
      <BreadcrumbPreview />
    </ComponentPage>
  )
}
