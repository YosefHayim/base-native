import copy from '@/copy/informational-02.json'
import { ComponentPage } from '@/docs/component-page'
import { InformationalPreview } from '@/pages/informational-02-preview'

export function InformationalPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/informational-02"
      title={copy.title}
    >
      <InformationalPreview />
    </ComponentPage>
  )
}
