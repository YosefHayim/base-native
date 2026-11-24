import copy from '@/copy/informational-01.json'
import { ComponentPage } from '@/docs/component-page'
import { InformationalPreview } from '@/pages/informational-01-preview'

export function InformationalPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/informational-01"
      title={copy.title}
    >
      <InformationalPreview />
    </ComponentPage>
  )
}
