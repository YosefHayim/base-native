import copy from '@/copy/inline-cta.json'
import { ComponentPage } from '@/docs/component-page'
import { InlineCtaPreview } from '@/pages/inline-cta-preview'

export function InlineCtaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/inline-cta"
      title={copy.title}
    >
      <InlineCtaPreview />
    </ComponentPage>
  )
}
