import copy from '@/copy/section-header.json'
import { ComponentPage } from '@/docs/component-page'
import { SectionHeaderPreview } from '@/pages/section-header-preview'

export function SectionHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/section-header"
      title={copy.title}
    >
      <SectionHeaderPreview />
    </ComponentPage>
  )
}
