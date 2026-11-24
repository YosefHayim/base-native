import copy from '@/copy/section-footer.json'
import { ComponentPage } from '@/docs/component-page'
import { SectionFooterPreview } from '@/pages/section-footer-preview'

export function SectionFooterPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/section-footer"
      title={copy.title}
    >
      <SectionFooterPreview />
    </ComponentPage>
  )
}
