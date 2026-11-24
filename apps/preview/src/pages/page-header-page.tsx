import copy from '@/copy/page-header.json'
import { ComponentPage } from '@/docs/component-page'
import { PageHeaderPreview } from '@/pages/page-header-preview'

export function PageHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/page-header"
      title={copy.title}
    >
      <PageHeaderPreview />
    </ComponentPage>
  )
}
